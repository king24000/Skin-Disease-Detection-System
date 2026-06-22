import React from 'react';

const CONDITIONS = [
  {
    name: "Melanoma",
    type: "Malignant Skin Cancer",
    severity: "Critical",
    desc: "A dangerous, invasive skin cancer that arises from melanocytes. Typically presents as asymmetrical moles with irregular borders and color variations. Prompt excision is vital.",
    color: "var(--sev-critical)"
  },
  {
    name: "Squamous Cell Carcinoma (SCC)",
    type: "Malignant Skin Cancer",
    severity: "High",
    desc: "A common malignant lesion arising from squamous cells in sun-exposed areas. Can grow into a firm red nodule, flat sore, or scaly crust. High cure rates if treated early.",
    color: "var(--sev-high)"
  },
  {
    name: "Basal Cell Carcinoma (BCC)",
    type: "Malignant Skin Cancer",
    severity: "Moderate-High",
    desc: "The most common skin malignancy. Appears as a pearly or waxy bump or flat, flesh-colored lesion. Extremely slow-growing and rarely metastasizes but can damage adjacent tissues.",
    color: "var(--sev-moderate)"
  },
  {
    name: "Actinic Keratosis (AK)",
    type: "Pre-cancerous Lesion",
    severity: "Moderate",
    desc: "Sun-induced pre-cancerous scaly patches. Commonly located on hands, forearms, face, scalp, and neck. A small percentage can convert to Squamous Cell Carcinoma.",
    color: "var(--sev-moderate)"
  },
  {
    name: "Benign Keratosis (BKL)",
    type: "Benign Growth",
    severity: "Low",
    desc: "Non-malignant skin markings (seborrheic keratosis, solar lentigo). Flat or slightly raised scaly brown/black lesions. Fully benign and harmless; removed only if irritated.",
    color: "var(--sev-low)"
  },
  {
    name: "Melanocytic Nevus (Mole)",
    type: "Benign Mole",
    severity: "Low",
    desc: "Standard benign skin mole created by pigment cells (melanocytes). They can be flat or raised. Monitor periodically for changes using standard ABCDE guidelines.",
    color: "var(--sev-low)"
  },
  {
    name: "Dermatofibroma (DF)",
    type: "Benign Nodule",
    severity: "Low",
    desc: "Small, harmless skin nodules that usually emerge on the lower legs. They are typically firm and can range in color from brown to gray-pink. Harmless and benign.",
    color: "var(--sev-low)"
  },
  {
    name: "Vascular Lesion (VASC)",
    type: "Benign Growth",
    severity: "Low",
    desc: "Abnormal blood vessel growths on skin including cherry angiomas and pyogenic granulomas. Completely benign; require no treatment unless they bleed repeatedly.",
    color: "var(--sev-low)"
  },
  {
    name: "Unknown / Unclassified",
    type: "Needs Review",
    severity: "Needs Evaluation",
    desc: "Detected lesion pattern does not map clearly to specific ISIC categories. Requires physical dermatological observation or dermoscopy to establish identification.",
    color: "var(--sev-unk)"
  }
];

export default function ConditionInfo() {
  return (
    <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 className="reference-section-title">ISIC Skin Pathology Reference Guide</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '800px' }}>
        A quick reference dashboard detailing the clinical classification, severity levels, and description of the 9 distinct skin lesions detected by the Derma-AI system.
      </p>

      <div className="reference-grid">
        {CONDITIONS.map((cond, idx) => (
          <div key={idx} className="reference-card">
            <div className="reference-card-header">
              <span className="reference-name">{cond.name}</span>
              <span 
                style={{ 
                  fontSize: '0.75rem', 
                  fontWeight: '800', 
                  color: cond.color, 
                  textTransform: 'uppercase',
                  border: `1px solid ${cond.color}40`,
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  background: `${cond.color}10`
                }}
              >
                {cond.severity}
              </span>
            </div>
            
            <p style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: '600' }}>{cond.type}</p>
            <p className="reference-desc">{cond.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
