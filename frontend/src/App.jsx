import React, { useState } from 'react';
import Header from './components/Header';
import UploadZone from './components/UploadZone';
import ResultsPanel from './components/ResultsPanel';
import ConditionInfo from './components/ConditionInfo';

export default function App() {
  // Configured to point to the active backend port 8001
  const BACKEND_URL = 'http://127.0.0.1:8001';

  const [resultData, setResultData] = useState(null);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePredictionStart = () => {
    setError(null);
    setResultData(null);
    setIsProcessing(true);
  };

  const handlePredictionSuccess = (data) => {
    setResultData(data);
    setIsProcessing(false);
  };

  const handlePredictionError = (errMsg) => {
    setError(errMsg);
    setIsProcessing(false);
  };

  const handleReset = () => {
    setResultData(null);
    setError(null);
  };

  return (
    <div className="app-container">
      {/* 1. Header Navigation */}
      <Header backendUrl={BACKEND_URL} />

      {/* 2. Main Workspace Layout */}
      <main className="main-grid">
        {/* Left Column: Image Upload & Diagnostics Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <UploadZone 
            onPredictionStart={handlePredictionStart}
            onPredictionSuccess={handlePredictionSuccess}
            onPredictionError={handlePredictionError}
            backendUrl={BACKEND_URL}
          />

          {error && (
            <div className="glass-card" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--sev-critical)' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <h4 style={{ fontWeight: '700' }}>Inference Error</h4>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                {error}
              </p>
            </div>
          )}

          {resultData && (
            <div className="glass-card" style={{ textAlign: 'center', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Upload New Photograph</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                Clear active scan results and submit a different lesion image for testing.
              </p>
              <button onClick={handleReset} className="btn btn-secondary" style={{ width: '100%' }}>
                Reset Workspace
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Visualizer and Results Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {resultData ? (
            <ResultsPanel 
              resultData={resultData} 
              backendUrl={BACKEND_URL}
            />
          ) : (
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '380px', color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              <div style={{ opacity: 0.25, marginBottom: '1.5rem' }}>
                {/* Large Microscope or Scanning graphic */}
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <circle cx="12" cy="11" r="3" />
                  <line x1="12" y1="3" x2="12" y2="21" />
                </svg>
              </div>
              
              {isProcessing ? (
                <>
                  <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', marginBottom: '0.5rem' }}>AI Running Inference...</h3>
                  <p style={{ maxWidth: '400px', fontSize: '0.85rem' }}>
                    Scanning tissue layers and mapping features against ISIC dermatology datasets. This should complete in a few moments.
                  </p>
                </>
              ) : (
                <>
                  <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', marginBottom: '0.5rem' }}>Awaiting Scan Image</h3>
                  <p style={{ maxWidth: '400px', fontSize: '0.85rem' }}>
                    Once a clinical image is uploaded on the left, the diagnostic breakdown, severity evaluations, and PDF action sheets will display here.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </main>

      {/* 3. Reference Handbook */}
      <ConditionInfo />

      {/* 4. Footer */}
      <footer style={{ marginTop: '3rem', padding: '1.5rem 0', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <div>
          <p>© 2026 Derma-AI Clinical Technologies. All rights reserved.</p>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <span>ISIC Archive v2.8 compliant</span>
          <span>Privacy & HIPAA Compliant</span>
        </div>
      </footer>
    </div>
  );
}
