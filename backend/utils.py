import os
from fpdf import FPDF
from datetime import datetime

# Disease metadata matching YOLO classes: MEL, NV, BCC, AK, BKL, DF, VASC, SCC, UNK
DISEASE_METADATA = {
    "MEL": {
        "name": "Melanoma",
        "type": "Malignant Skin Cancer (Critical)",
        "severity": "Critical",
        "color": (220, 38, 38),  # Red #dc2626
        "description": "A highly aggressive form of skin cancer arising from pigment-producing melanocytes. It can metastasize rapidly if not treated early.",
        "action": "Urgent consultation with a dermatologist. Biopsy and surgical excision are highly recommended."
    },
    "SCC": {
        "name": "Squamous Cell Carcinoma",
        "type": "Malignant Skin Cancer (High Risk)",
        "severity": "High",
        "color": (239, 68, 68),  # Light Red #ef4444
        "description": "A common form of skin cancer that develops in the squamous cells of the outer layer of the skin. Can be invasive if left untreated.",
        "action": "Consult a dermatologist for clinical evaluation. Excision, curettage, or cryotherapy is typically required."
    },
    "BCC": {
        "name": "Basal Cell Carcinoma",
        "type": "Malignant Skin Cancer (Moderate-High Risk)",
        "severity": "Moderate-High",
        "color": (245, 158, 11),  # Amber #f59e0b
        "description": "The most common type of skin cancer. It is slow-growing and rarely metastasizes, but can cause significant local tissue damage if ignored.",
        "action": "Schedule an appointment with a dermatologist. Usually treated with minor outpatient excision or topical therapies."
    },
    "AK": {
        "name": "Actinic Keratosis",
        "type": "Pre-cancerous Lesion (Moderate Risk)",
        "severity": "Moderate",
        "color": (217, 119, 6),  # Dark Amber #d97706
        "description": "A rough, scaly patch on the skin caused by years of sun exposure. Can progress to Squamous Cell Carcinoma if untreated.",
        "action": "Dermatologist evaluation. Often treated with cryotherapy (freezing), topical creams, or photodynamic therapy."
    },
    "BKL": {
        "name": "Benign Keratosis",
        "type": "Benign Lesion (Low Risk)",
        "severity": "Low",
        "color": (5, 150, 105),  # Emerald #059669
        "description": "Non-cancerous skin growths (e.g., seborrheic keratosis, solar lentigo). Extremely common in older adults and completely harmless.",
        "action": "No treatment required. If the lesion becomes irritated, itchy, or bleeds, consult a doctor for cosmetic removal."
    },
    "NV": {
        "name": "Melanocytic Nevus (Mole)",
        "type": "Benign Mole (Low Risk)",
        "severity": "Low",
        "color": (16, 185, 129),  # Green #10b981
        "description": "A common, benign growth on the skin (mole) caused by clusters of melanocytes. Normal and non-cancerous.",
        "action": "No treatment required. Monitor the mole for changes in size, shape, or color using the ABCDE guidelines (Asymmetry, Border, Color, Diameter, Evolving)."
    },
    "DF": {
        "name": "Dermatofibroma",
        "type": "Benign Fibrous Nodule (Low Risk)",
        "severity": "Low",
        "color": (16, 185, 129),  # Green
        "description": "A common benign skin nodule, typically found on the lower legs. Often feels like a hard small bump under the skin.",
        "action": "Benign. No action required unless it causes discomfort, changes color, or becomes cosmetically undesirable."
    },
    "VASC": {
        "name": "Vascular Lesion",
        "type": "Benign Vascular Growth (Low Risk)",
        "severity": "Low",
        "color": (16, 185, 129),  # Green
        "description": "Benign skin abnormalities involving blood vessels, such as cherry angiomas, angiokeratomas, or pyogenic granulomas.",
        "action": "No treatment needed. Seek medical advice if the lesion bleeds easily, grows rapidly, or causes aesthetic concern."
    },
    "UNK": {
        "name": "Unknown / Unclassified",
        "type": "Undetermined Lesion",
        "severity": "Needs Evaluation",
        "color": (107, 114, 128),  # Gray #6b7280
        "description": "The AI model detected an atypical skin feature but could not map it with high confidence to a specific ISIC class.",
        "action": "Consult a physician or dermatologist to evaluate the lesion in person. Keep the area protected from sun."
    }
}

class ClinicReportPDF(FPDF):
    def header(self):
        # Top banner background
        self.set_fill_color(30, 41, 59) # Deep slate #1e293b
        self.rect(0, 0, 210, 40, 'F')
        
        # Title
        self.set_text_color(255, 255, 255)
        self.set_font('helvetica', 'B', 20)
        self.cell(0, 10, 'DERMA-AI DIAGNOSTIC CLINIC', ln=True, align='L')
        
        # Subtitle
        self.set_font('helvetica', 'I', 10)
        self.cell(0, 5, 'Automated Dermatological Skin Lesion Analysis Report', ln=True, align='L')
        
        # Right aligned contact info
        self.set_y(12)
        self.set_x(140)
        self.set_font('helvetica', '', 9)
        self.cell(0, 4, 'Web: clinical-ai.derma.org', ln=True, align='R')
        self.set_x(140)
        self.cell(0, 4, 'Support: contact@derma.org', ln=True, align='R')
        self.set_x(140)
        self.cell(0, 4, 'System Version: v1.0.0 (YOLOv8)', ln=True, align='R')
        
        self.set_y(45) # Reset position below header

    def footer(self):
        self.set_y(-25)
        self.set_line_width(0.3)
        self.set_draw_color(203, 213, 225) # Slate-200
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(2)
        
        # Disclaimer
        self.set_text_color(100, 116, 139) # Slate-500
        self.set_font('helvetica', 'I', 7.5)
        self.multi_cell(0, 3.5, 
            "DISCLAIMER: This report is generated by a computer vision artificial intelligence assistant for diagnostic support. "
            "It does not constitute direct medical advice. All findings must be validated and confirmed by a board-certified "
            "dermatologist or medical professional before establishing any clinical treatment plan or surgical intervention.",
            align='C'
        )
        
        # Page Number
        self.set_y(-10)
        self.set_font('helvetica', '', 8)
        self.cell(0, 5, f'Page {self.page_no()}', align='R')


def generate_report_pdf(
    patient_name: str,
    patient_age: str,
    patient_gender: str,
    date_str: str,
    findings: list,
    original_img_path: str = None,
    annotated_img_path: str = None
) -> bytearray:
    """
    Generates a beautiful professional PDF report using FPDF2.
    findings: List of dicts: [{'class_id': 'MEL', 'confidence': 0.89, 'box': [...]}]
    """
    pdf = ClinicReportPDF()
    pdf.set_margins(15, 45, 15)
    pdf.add_page()
    
    # 1. Patient Metadata Card
    pdf.set_fill_color(248, 250, 252) # Slate-50
    pdf.set_draw_color(226, 232, 240) # Slate-200
    pdf.rect(15, 45, 180, 25, 'FD')
    
    pdf.set_y(48)
    pdf.set_font('helvetica', 'B', 10)
    pdf.set_text_color(71, 85, 105) # Slate-600
    
    # Grid structure
    pdf.set_x(20)
    pdf.cell(40, 5, 'PATIENT NAME:')
    pdf.cell(40, 5, 'AGE / GENDER:')
    pdf.cell(50, 5, 'SCAN DATE:')
    pdf.cell(30, 5, 'REPORT ID:')
    pdf.ln(5)
    
    pdf.set_font('helvetica', '', 10)
    pdf.set_text_color(15, 23, 42) # Slate-900
    pdf.set_x(20)
    pdf.cell(40, 5, patient_name)
    pdf.cell(40, 5, f"{patient_age} / {patient_gender}")
    pdf.cell(50, 5, date_str)
    report_id = f"DM-{datetime.now().strftime('%Y%m%d%H%M%S')}"
    pdf.cell(30, 5, report_id)
    
    # 2. Section: Diagnostic Findings Summary
    pdf.set_y(78)
    pdf.set_font('helvetica', 'B', 12)
    pdf.set_text_color(30, 41, 59) # Slate-800
    pdf.cell(0, 6, "DIAGNOSTIC SUMMARY", ln=True)
    pdf.set_draw_color(30, 41, 59)
    pdf.line(15, pdf.get_y(), 195, pdf.get_y())
    pdf.ln(4)
    
    if not findings:
        pdf.set_font('helvetica', '', 10)
        pdf.set_text_color(100, 116, 139)
        pdf.cell(0, 10, "No skin lesions detected in the analyzed image.", ln=True)
    else:
        # Table Header
        pdf.set_fill_color(241, 245, 249) # Slate-100
        pdf.set_font('helvetica', 'B', 9)
        pdf.set_text_color(71, 85, 105)
        pdf.cell(50, 8, ' Detected Lesion Type', fill=True)
        pdf.cell(40, 8, ' Severity', fill=True)
        pdf.cell(30, 8, ' Confidence', fill=True)
        pdf.cell(60, 8, ' Primary Action Recommendation', fill=True)
        pdf.ln(8)
        
        # Sort findings by confidence desc
        sorted_findings = sorted(findings, key=lambda x: x['confidence'], reverse=True)
        
        pdf.set_font('helvetica', '', 9.5)
        for idx, item in enumerate(sorted_findings):
            cid = item['class_id']
            meta = DISEASE_METADATA.get(cid, DISEASE_METADATA["UNK"])
            
            # Alternating rows
            if idx % 2 == 1:
                pdf.set_fill_color(248, 250, 252) # Slate-50
            else:
                pdf.set_fill_color(255, 255, 255)
            
            pdf.set_text_color(15, 23, 42)
            # Col 1: Name
            pdf.cell(50, 8, f" {meta['name']}", fill=True)
            
            # Col 2: Severity (Color coded)
            r, g, b = meta['color']
            pdf.set_text_color(r, g, b)
            pdf.set_font('helvetica', 'B', 9.5)
            pdf.cell(40, 8, f" {meta['severity']}", fill=True)
            
            # Col 3: Confidence
            pdf.set_text_color(15, 23, 42)
            pdf.set_font('helvetica', '', 9.5)
            pdf.cell(30, 8, f" {item['confidence']*100:.1f}%", fill=True)
            
            # Col 4: Action (truncated cell or clean text wrap)
            action_text = meta['action']
            if len(action_text) > 33:
                action_text = action_text[:30] + "..."
            pdf.cell(60, 8, f" {action_text}", fill=True)
            pdf.ln(8)
    
    # 3. Section: Image Analysis Plates
    # We will lay them side by side
    pdf.set_y(pdf.get_y() + 6)
    pdf.set_font('helvetica', 'B', 12)
    pdf.set_text_color(30, 41, 59)
    pdf.cell(0, 6, "IMAGE ANALYSIS PLATES", ln=True)
    pdf.line(15, pdf.get_y(), 195, pdf.get_y())
    pdf.ln(4)
    
    y_before_images = pdf.get_y()
    
    image_width = 80
    image_height = 65
    
    has_orig = original_img_path and os.path.exists(original_img_path)
    has_annot = annotated_img_path and os.path.exists(annotated_img_path)
    
    if has_orig and has_annot:
        # Side-by-side
        pdf.image(original_img_path, x=15, y=y_before_images, w=image_width, h=image_height)
        pdf.image(annotated_img_path, x=115, y=y_before_images, w=image_width, h=image_height)
        
        # Labels below images
        pdf.set_y(y_before_images + image_height + 2)
        pdf.set_font('helvetica', 'I', 8.5)
        pdf.set_text_color(100, 116, 139)
        pdf.set_x(15)
        pdf.cell(image_width, 4, "Plate A: Submitted Clinical Photograph", align='C')
        pdf.set_x(115)
        pdf.cell(image_width, 4, "Plate B: Computer Vision AI Detections", align='C')
        
        pdf.set_y(pdf.get_y() + 6)
    elif has_orig or has_annot:
        img_path = original_img_path if has_orig else annotated_img_path
        # Centered single image
        pdf.image(img_path, x=65, y=y_before_images, w=image_width, h=image_height)
        pdf.set_y(y_before_images + image_height + 2)
        pdf.set_font('helvetica', 'I', 8.5)
        pdf.set_text_color(100, 116, 139)
        pdf.set_x(65)
        pdf.cell(image_width, 4, "Submitted Clinical Image & AI Markups", align='C')
        
        pdf.set_y(pdf.get_y() + 6)
    else:
        pdf.set_font('helvetica', '', 9.5)
        pdf.set_text_color(100, 116, 139)
        pdf.cell(0, 10, "Image visual plates are unavailable.", ln=True)
        pdf.set_y(pdf.get_y() + 4)
        
    # 4. Detailed Condition Breakdown
    # Only show descriptions for detected classes to keep it concise and relevant
    if findings:
        pdf.set_font('helvetica', 'B', 12)
        pdf.set_text_color(30, 41, 59)
        pdf.cell(0, 6, "DETAILED CLINICAL ANALYSIS", ln=True)
        pdf.line(15, pdf.get_y(), 195, pdf.get_y())
        pdf.ln(4)
        
        # Filter unique class ids detected
        detected_cids = list(set([item['class_id'] for item in findings]))
        for cid in detected_cids:
            meta = DISEASE_METADATA.get(cid, DISEASE_METADATA["UNK"])
            
            # Print condition title
            pdf.set_font('helvetica', 'B', 10)
            r, g, b = meta['color']
            pdf.set_text_color(r, g, b)
            pdf.cell(0, 5, f"{meta['name']} ({meta['type']})", ln=True)
            
            # Print description
            pdf.set_font('helvetica', '', 9)
            pdf.set_text_color(15, 23, 42)
            pdf.multi_cell(0, 4, f"Description: {meta['description']}")
            
            # Print action recommendation
            pdf.set_font('helvetica', 'B', 9)
            pdf.set_text_color(71, 85, 105)
            pdf.write(4, "Recommended Action: ")
            pdf.set_font('helvetica', '', 9)
            pdf.set_text_color(15, 23, 42)
            pdf.multi_cell(0, 4, meta['action'])
            pdf.ln(3)

    return pdf.output()
