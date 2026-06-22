import React, { useState, useEffect } from 'react';

export default function ResultsPanel({ resultData, backendUrl }) {
  const [patientName, setPatientName] = useState('Jane Doe');
  const [patientAge, setPatientAge] = useState('45');
  const [patientGender, setPatientGender] = useState('Female');
  const [selectedFindingIndex, setSelectedFindingIndex] = useState(0);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Set default selected finding when findings change
  useEffect(() => {
    if (resultData && resultData.findings && resultData.findings.length > 0) {
      setSelectedFindingIndex(0);
    }
  }, [resultData]);

  if (!resultData) return null;

  const { original_image_url, annotated_image_url, findings } = resultData;
  const hasFindings = findings && findings.length > 0;

  // Find the selected finding details
  const activeFinding = hasFindings ? findings[selectedFindingIndex] : null;

  // Handle PDF report generation and download
  const handleDownloadReport = async () => {
    setGeneratingPdf(true);
    try {
      const response = await fetch(`${backendUrl}/api/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patient_name: patientName,
          patient_age: patientAge,
          patient_gender: patientGender,
          filename: resultData.filename,
          findings: findings,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const safeName = patientName.replace(/\s+/g, '_').substring(0, 20);
      a.download = `DermaAI_Report_${safeName}_${new Date().toISOString().slice(0,10).replace(/-/g,'')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Error generating PDF report. Please verify connection to the server.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const getSeverityClass = (sev) => {
    if (!sev) return 'needs-evaluation';
    const s = sev.toLowerCase();
    if (s.includes('critical')) return 'critical';
    if (s.includes('high')) return 'high';
    if (s.includes('moderate-high')) return 'moderate-high';
    if (s.includes('moderate')) return 'moderate';
    if (s.includes('low')) return 'low';
    return 'needs-evaluation';
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Panel Header */}
      <div className="results-header">
        <div>
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>AI Analysis Results</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Scan completed and annotated successfully</p>
        </div>
        
        <button 
          onClick={handleDownloadReport} 
          disabled={generatingPdf}
          className={`btn btn-primary ${generatingPdf ? 'btn-disabled' : ''}`}
        >
          {generatingPdf ? (
            <>
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.5rem', animation: 'spin 1s infinite linear' }}>
                <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                <path d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating PDF...
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download PDF Report
            </>
          )}
        </button>
      </div>

      {/* Patient info metadata card inputs */}
      <div className="patient-info-inputs">
        <div className="input-group">
          <label htmlFor="pName">Patient Name</label>
          <input 
            type="text" 
            id="pName" 
            value={patientName} 
            onChange={(e) => setPatientName(e.target.value)} 
          />
        </div>
        <div className="input-group">
          <label htmlFor="pAge">Age</label>
          <input 
            type="number" 
            id="pAge" 
            value={patientAge} 
            onChange={(e) => setPatientAge(e.target.value)} 
          />
        </div>
        <div className="input-group">
          <label htmlFor="pGender">Gender</label>
          <select 
            id="pGender" 
            value={patientGender} 
            onChange={(e) => setPatientGender(e.target.value)}
          >
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Image plates Side-by-side */}
      <div className="visualizer-container">
        <div className="image-plate-wrapper">
          <span className="image-plate-title">Plate A: Original photograph</span>
          <img 
            src={`${backendUrl}${original_image_url}`} 
            alt="Original Skin Lesion" 
            className="image-plate"
          />
        </div>
        <div className="image-plate-wrapper">
          <span className="image-plate-title">Plate B: AI Bounding Detections</span>
          <img 
            src={`${backendUrl}${annotated_image_url}`} 
            alt="AI Annotated Skin Lesion" 
            className="image-plate"
          />
        </div>
      </div>

      {/* Findings Section */}
      <div>
        <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', fontWeight: '600' }}>
          Detections ({findings.length})
        </h3>
        
        {!hasFindings ? (
          <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>No skin lesions were successfully detected or recognized.</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>If a lesion exists, ensure the photo is centered, focused, and has adequate illumination.</p>
          </div>
        ) : (
          <div className="findings-container">
            {findings.map((item, idx) => (
              <div 
                key={idx} 
                className="finding-row"
                style={{ 
                  cursor: 'pointer',
                  borderColor: selectedFindingIndex === idx ? 'var(--color-primary)' : 'var(--border-color)',
                  backgroundColor: selectedFindingIndex === idx ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255, 255, 255, 0.02)'
                }}
                onClick={() => setSelectedFindingIndex(idx)}
              >
                <div className="finding-info">
                  <span className="finding-name">{item.name}</span>
                  <span className="finding-type">{item.type}</span>
                </div>
                
                <div className="confidence-bar-wrapper">
                  <div className="confidence-bar-bg">
                    <div 
                      className="confidence-bar-fill" 
                      style={{ width: `${item.confidence * 100}%` }}
                    />
                  </div>
                  <span className="confidence-text">{(item.confidence * 100).toFixed(0)}%</span>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  <span className={`severity-badge ${getSeverityClass(item.severity)}`}>
                    {item.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Finding Details */}
      {activeFinding && (
        <div className="details-box">
          <div className="details-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--color-primary)' }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span>Clinical Information & Guidance - {activeFinding.name}</span>
          </div>
          
          <p className="details-desc">{activeFinding.description}</p>
          
          <div className="details-action">
            <p style={{ fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              Primary Action Recommendation
            </p>
            <p>{activeFinding.action}</p>
          </div>
        </div>
      )}
    </div>
  );
}
