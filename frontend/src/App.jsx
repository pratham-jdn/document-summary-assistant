import React, { useState } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import SummaryDisplay from './components/SummaryDisplay';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  const [result, setResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUploadSuccess = (data) => {
    setResult(data);
    setIsProcessing(false);
  };

  const handleUploadStart = () => {
    setIsProcessing(true);
    setResult(null);
  };

  const handleUploadError = () => {
    setIsProcessing(false);
  };

  const handleReset = () => {
    setResult(null);
    setIsProcessing(false);
  };

  return (
    <ErrorBoundary>
      <div className="app">
        <Header />
        
        <main className="main-content">
          <div className="container">
            {!result && !isProcessing && (
              <div className="welcome-section">
                <div className="welcome-content">
                  <h2>Transform Your Documents into Smart Summaries</h2>
                  <p>
                    Upload any PDF or image document and get intelligent summaries in seconds. 
                    Our AI-powered system extracts text and creates concise, informative summaries 
                    tailored to your needs.
                  </p>
                  
                  <div className="features-grid">
                    <div className="feature-card">
                      <div className="feature-icon">📄</div>
                      <h3>PDF Support</h3>
                      <p>Extract text from any PDF document while preserving formatting</p>
                    </div>
                    
                    <div className="feature-card">
                      <div className="feature-icon">🖼️</div>
                      <h3>OCR Technology</h3>
                      <p>Convert scanned documents and images to searchable text</p>
                    </div>
                    
                    <div className="feature-card">
                      <div className="feature-icon">🤖</div>
                      <h3>AI Summaries</h3>
                      <p>Generate intelligent summaries at 5%, 10%, or 20% of original length</p>
                    </div>
                    
                    <div className="feature-card">
                      <div className="feature-icon">⚡</div>
                      <h3>Fast Processing</h3>
                      <p>Get results in seconds with our optimized processing pipeline</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="upload-section">
              <FileUpload
                onUploadSuccess={handleUploadSuccess}
                onUploadStart={handleUploadStart}
                onUploadError={handleUploadError}
                isProcessing={isProcessing}
              />
            </div>

            {result && (
              <div className="results-section">
                <SummaryDisplay 
                  result={result} 
                  onReset={handleReset}
                />
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;