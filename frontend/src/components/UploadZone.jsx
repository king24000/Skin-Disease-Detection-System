import React, { useState, useRef } from 'react';

export default function UploadZone({ onPredictionStart, onPredictionSuccess, onPredictionError, backendUrl }) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [threshold, setThreshold] = useState(20); // Default to 20%
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Invalid file format. Please upload an image file (PNG, JPG, JPEG).");
      return;
    }

    setLoading(true);
    onPredictionStart();

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${backendUrl}/api/predict?conf=${threshold / 100}`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Inference failed");
      }

      const data = await response.json();
      onPredictionSuccess(data);
    } catch (err) {
      console.error(err);
      onPredictionError(err.message || "Could not process skin image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>Analyze Lesion Image</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        Upload a clear, well-lit, close-up photograph of the skin lesion to analyze it against ISIC criteria.
      </p>

      {loading ? (
        <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div className="spinner"></div>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Analyzing Skin Lesion...</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Running YOLOv8 deep learning inference</p>
        </div>
      ) : (
        <div 
          className={`dropzone ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
        >
          <input 
            ref={fileInputRef}
            type="file" 
            className="file-input" 
            accept="image/*"
            onChange={handleChange}
          />
          
          <div className="dropzone-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          
          <h3 style={{ fontSize: '1.05rem', fontWeight: '600', marginBottom: '0.25rem' }}>
            Drag & drop skin photo here
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
            Supports PNG, JPG, JPEG up to 10MB
          </p>
          
          <button type="button" className="btn btn-secondary" onClick={(e) => { e.stopPropagation(); onButtonClick(); }}>
            Browse Local Files
          </button>
        </div>
      )}

      {/* Detection Confidence threshold slider */}
      {!loading && (
        <div style={{
          marginTop: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          background: 'rgba(255,255,255,0.02)',
          padding: '0.75rem',
          borderRadius: '10px',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: '600' }}>Inference Threshold</span>
            <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{threshold}% confidence</span>
          </div>
          <input 
            type="range" 
            min="10" 
            max="80" 
            value={threshold} 
            onChange={(e) => setThreshold(Number(e.target.value))}
            style={{
              width: '100%',
              accentColor: 'var(--color-primary)',
              cursor: 'pointer',
              height: '6px',
              borderRadius: '999px',
              backgroundColor: 'rgba(255,255,255,0.1)'
            }}
          />
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Lower threshold (e.g. 15%-25%) shows more detections/subtle lesions; higher threshold (e.g. 40%+) filters out low-confidence boxes.
          </span>
        </div>
      )}
    </div>
  );
}
