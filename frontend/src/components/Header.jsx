import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import './Header.css';

const Header = () => {
  const [backendStatus, setBackendStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    let aborted = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    fetch(`${API_URL}/api/health`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Health check failed'))))
      .then(() => {
        if (!aborted) setBackendStatus('online');
      })
      .catch(() => {
        if (!aborted) setBackendStatus('offline');
      })
      .finally(() => clearTimeout(timeoutId));

    return () => {
      aborted = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [API_URL]);

  const statusColor = backendStatus === 'online' ? '#16a34a' : backendStatus === 'offline' ? '#dc2626' : '#f59e0b';
  const statusText = backendStatus === 'online' ? 'Backend Online' : backendStatus === 'offline' ? 'Backend Offline' : 'Checking…';

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <FileText size={32} className="logo-icon" />
            <div className="logo-text">
              <h1>Document Summary Assistant</h1>
              <span className="logo-tagline">AI-Powered Document Analysis</span>
            </div>
          </div>

          <nav className="nav" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <a href="#features" className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How it Works</a>
            <span
              aria-live="polite"
              title={statusText}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 10px',
                borderRadius: '9999px',
                background: '#1118270d',
                fontSize: '0.875rem',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: statusColor,
                  display: 'inline-block',
                }}
              />
              {statusText}
            </span>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;