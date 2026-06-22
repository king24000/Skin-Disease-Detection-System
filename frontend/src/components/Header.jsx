import React, { useEffect, useState } from 'react';

export default function Header({ backendUrl }) {
  const [online, setOnline] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/health`);
        const data = await response.json();
        if (data.status === 'healthy') {
          setOnline(true);
        } else {
          setOnline(false);
        }
      } catch (err) {
        setOnline(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, [backendUrl]);

  return (
    <header className="header-wrapper">
      <div className="logo-section">
        <div className="logo-icon">
          {/* Microscope or Shield with Cross SVG */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M8 11h8" />
            <path d="M12 7v8" />
          </svg>
        </div>
        <div>
          <h1 className="logo-text">Derma-AI</h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Clinical Decision Support System</p>
        </div>
      </div>
      
      <div>
        {online ? (
          <div className="health-status-badge">
            <span className="health-status-dot"></span>
            AI MODEL ONLINE
          </div>
        ) : (
          <div className="health-status-badge" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)', color: 'var(--sev-critical)' }}>
            <span className="health-status-dot" style={{ backgroundColor: 'var(--sev-critical)', animation: 'none' }}></span>
            AI MODEL OFFLINE
          </div>
        )}
      </div>
    </header>
  );
}
