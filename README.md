# Derma-AI: Skin Disease Detection System

An advanced, clinical-grade **Skin Disease Detection System** featuring a **FastAPI backend** (Python) integrated with a YOLOv8 deep learning model, and a **premium React frontend** (Vite) styled with state-of-the-art glassmorphic aesthetics. This application is designed for dermatology clinics, general practitioners, and remote hospitals to aid in clinical decision-making.

---

## 🌟 Key Features

1. **Patient Skin Lesion Upload**: Clinicians can drag and drop or browse skin tissue images.
2. **AI-Powered Diagnostics**: Runs YOLOv8 object detection to identify, annotate, and classify 9 skin conditions based on the ISIC Archive criteria.
3. **Clinical Bounding Annotations**: Displays a side-by-side comparison of the original photograph alongside the computer vision markup bounding box.
4. **Interactive Diagnosis Metrics**: Displays custom confidence percentages and color-coded clinical severity levels (Critical, High, Moderate, Low).
5. **PDF Report Compiler**: Dynamically generates and downloads clinical PDF reports containing clinic header templates, patient metadata, visual plates, diagnostic scores, and clinical actions.
6. **Clinic Reference Library**: A searchable, modular reference guidebook for clinic personnel detailing each condition's description and standard actions.

---

## 🔍 Supported Conditions & Classifications
The underlying AI model is trained on the largest skin lesion datasets (ISIC Archive) to detect:
- **Melanoma (`MEL`)** — Critical (Skin Cancer)
- **Squamous Cell Carcinoma (`SCC`)** — High Risk (Skin Cancer)
- **Basal Cell Carcinoma (`BCC`)** — Moderate-High (Skin Cancer)
- **Actinic Keratosis (`AK`)** — Moderate (Pre-cancerous)
- **Benign Keratosis (`BKL`)** — Low Risk (Harmless/Benign)
- **Melanocytic Nevi (`NV`)** — Low Risk (Benign Mole)
- **Dermatofibroma (`DF`)** — Low Risk (Benign)
- **Vascular Lesions (`VASC`)** — Low Risk (Benign)
- **Unknown (`UNK`)** — Needs Evaluation

---

## 🛠️ Technology Stack
- **Backend API**: Python 3.10+, FastAPI, PyTorch 2.6+, Ultralytics (YOLOv8), `fpdf2` (PDF compiling), Pillow (Image manipulation).
- **Frontend Dashboard**: React (v19), Vite, Vanilla CSS Design System (Outfit & Plus Jakarta Sans typography, custom interactive scrollbars, glow grids).

---

## 📁 Directory Structure
```text
Skin Disease Detection System/
├── backend/
│   ├── main.py        # FastAPI API routes, inference pipeline, mounts
│   └── utils.py       # ISIC class mappings, severity codes, FPDF generator
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx       # Navigation, logo, real-time health checks
│   │   │   ├── UploadZone.jsx   # Drag-and-drop file uploader & spinners
│   │   │   ├── ResultsPanel.jsx # Side-by-side canvas, meters, PDF action
│   │   │   └── ConditionInfo.jsx# Reference accordion for clinic staff
│   │   ├── App.jsx              # Central state controller
│   │   ├── index.css            # Dark glassmorphism styling definitions
│   │   └── main.jsx             # React mounting anchor
│   └── index.html               # Page metadata and template
├── models/
│   └── best.pt                  # YOLOv8 Nano custom weights file
└── README.md                    # System documentation
```

---

## 🚀 Installation & Setup

### Prerequisite Checklist
Make sure you have **Python 3.8+** and **Node.js 18+** installed.

### 1. Set Up and Run the Python Backend
Open a terminal in the root directory of the project:

```bash
# Install required Python packages if not already present
pip install fastapi uvicorn ultralytics torch torchvision pillow fpdf2 requests python-multipart

# Start the FastAPI server on port 8001
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8001
```
The API Swagger documentation will be accessible at: `http://127.0.0.1:8001/docs`

### 2. Set Up and Run the React Frontend
Open a new terminal window in the root directory:

```bash
# Navigate to the frontend directory
cd frontend

# Install Node dependencies
npm install

# Run the development server
npm run dev
```
Open your browser and navigate to the local access URL: `http://localhost:5173/`

---

## ⚠️ Clinical Disclaimer
This system is an Artificial Intelligence-powered **clinical decision support tool**. It is **not** a standalone diagnostic device. All generated predictions, confidence intervals, and PDF reports must be reviewed and confirmed by a board-certified dermatologist or qualified medical professional before clinical treatment is administered.
