import os
import shutil
import uuid
from datetime import datetime
from typing import List
from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import Response, JSONResponse
from pydantic import BaseModel

# Patch torch.load to default to weights_only=False to bypass PyTorch 2.6 strict loading
import torch
orig_load = torch.load
torch.load = lambda *args, **kwargs: orig_load(*args, **{**kwargs, 'weights_only': False})

from ultralytics import YOLO
from backend.utils import DISEASE_METADATA, generate_report_pdf

app = FastAPI(
    title="Skin Disease Detection System API",
    description="Backend API for classifying skin lesions using YOLOv8 and generating clinical PDF reports",
    version="1.0.0"
)

# Enable CORS for React frontend (runs on 5173 or similar port by default)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists
UPLOAD_DIR = os.path.abspath("uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Mount the uploads directory to serve images to the frontend
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Load YOLO model
MODEL_PATH = os.path.abspath("models/best.pt")
if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")

print("Loading YOLOv8 model...")
model = YOLO(MODEL_PATH)
print("Model loaded successfully. Class names:", model.names)


@app.post("/api/predict")
async def predict_lesion(file: UploadFile = File(...), conf: float = 0.20):
    """
    Accepts a skin image, runs YOLOv8 detection, draws bounding boxes,
    saves the annotated image, and returns the findings.
    """
    # Verify file is an image
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    # Create unique filename base
    file_ext = os.path.splitext(file.filename)[1]
    if not file_ext:
        file_ext = ".jpg"
    unique_id = str(uuid.uuid4())
    
    orig_filename = f"orig_{unique_id}{file_ext}"
    annotated_filename = f"annot_{unique_id}{file_ext}"
    
    orig_path = os.path.join(UPLOAD_DIR, orig_filename)
    annot_path = os.path.join(UPLOAD_DIR, annotated_filename)

    # Save original uploaded image
    try:
        with open(orig_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save uploaded image: {str(e)}")

    # Run inference
    try:
        results = model(orig_path, conf=conf)
        result = results[0]
        
        # Save annotated image
        result.save(filename=annot_path)
        
        # Parse detections
        findings = []
        for box in result.boxes:
            cls_id = int(box.cls[0].item())
            conf = float(box.conf[0].item())
            xyxy = box.xyxy[0].tolist()  # [xmin, ymin, xmax, ymax]
            class_name = model.names.get(cls_id, "UNK")
            
            # Map standard ISIC classes metadata
            meta = DISEASE_METADATA.get(class_name, DISEASE_METADATA["UNK"])
            
            findings.append({
                "class_id": class_name,
                "name": meta["name"],
                "type": meta["type"],
                "severity": meta["severity"],
                "confidence": conf,
                "box": [round(coord, 2) for coord in xyxy],
                "description": meta["description"],
                "action": meta["action"]
            })
            
        # If no lesions were detected, we might want to return an empty findings list
        # React frontend will handle this cleanly.
        
        return JSONResponse(content={
            "filename": unique_id + file_ext,
            "original_image_url": f"/uploads/{orig_filename}",
            "annotated_image_url": f"/uploads/{annotated_filename}",
            "findings": findings
        })
        
    except Exception as e:
        # Cleanup file if failure
        if os.path.exists(orig_path):
            os.remove(orig_path)
        raise HTTPException(status_code=500, detail=f"Inference failed: {str(e)}")


class ReportRequest(BaseModel):
    patient_name: str
    patient_age: str
    patient_gender: str
    filename: str
    findings: List[dict]


@app.post("/api/report")
async def download_report(request: ReportRequest):
    """
    Generates a PDF report containing patient info, original and annotated images,
    and detailed diagnostic summaries.
    """
    unique_id_ext = request.filename
    orig_filename = f"orig_{unique_id_ext}"
    annotated_filename = f"annot_{unique_id_ext}"
    
    orig_path = os.path.join(UPLOAD_DIR, orig_filename)
    annot_path = os.path.join(UPLOAD_DIR, annotated_filename)
    
    # Ensure files exist on disk
    if not os.path.exists(orig_path):
        orig_path = None
    if not os.path.exists(annot_path):
        annot_path = None

    date_str = datetime.now().strftime("%Y-%m-%d %I:%M %p")

    try:
        # Generate report bytes using utils.py generator
        pdf_bytes = generate_report_pdf(
            patient_name=request.patient_name,
            patient_age=request.patient_age,
            patient_gender=request.patient_gender,
            date_str=date_str,
            findings=request.findings,
            original_img_path=orig_path,
            annotated_img_path=annot_path
        )
        
        safe_name = request.patient_name.replace(" ", "_")[:20]
        report_filename = f"DermaAI_Report_{safe_name}_{datetime.now().strftime('%Y%m%d')}.pdf"
        
        return Response(
            content=bytes(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={report_filename}",
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF report: {str(e)}")


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "model_loaded": model is not None}
