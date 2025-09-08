import React, { useState } from 'react';
import { FileText, Clock, RotateCcw, Copy, Check, Eye, EyeOff } from 'lucide-react';
import './SummaryDisplay.css';

const SummaryDisplay = ({ result, onReset }) => {
  const [activeTab, setActiveTab] = useState('short');
  const [showFullText, setShowFullText] = useState(false);
  const [copiedTab, setCopiedTab] = useState(null);

  const { 
    originalName, 
    summaries, 
    extractedText, 
    textLength, 
    processingTime,
    fileSize,
    mimeType 
  } = result;

  const formatProcessingTime = (ms) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const copyToClipboard = async (text, tabName) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTab(tabName);
      setTimeout(() => setCopiedTab(null), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const getSummaryStats = (summary) => {
    const words = summary.split(/\s+/).length;
    const sentences = summary.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    return { words, sentences };
  };

  const compressionRatio = textLength > 0 ? 
    ((summaries[activeTab]?.length || 0) / textLength * 100).toFixed(1) : 0;

  return (
    <div className="summary-display">
      {/* Document Info Header */}
      <div className="card document-info">
        <div className="card-body">
          <div className="document-header">
            <div className="document-title">
              <FileText size={24} className="document-icon" />
              <div>
                <h3>{originalName}</h3>
                <div className="document-meta">
                  <span>{formatFileSize(fileSize)}</span>
                  <span>•</span>
                  <span>{textLength.toLocaleString()} characters</span>
                  <span>•</span>
                  <span>Processed in {formatProcessingTime(processingTime)}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={onReset}
              className="btn btn-secondary"
              title="Upload another document"
            >
              <RotateCcw size={16} />
              New Document
            </button>
          </div>
        </div>
      </div>

      {/* Summary Section */}
      <div className="card summary-card">
        <div className="card-header">
          <div className="summary-header">
            <h3>AI-Generated Summary</h3>
            <div className="summary-tabs">
              {Object.keys(summaries).map((length) => (
                <button
                  key={length}
                  onClick={() => setActiveTab(length)}
                  className={`tab-button ${activeTab === length ? 'active' : ''}`}
                >
                  {length === 'short' ? 'Short (5%)' : 
                   length === 'medium' ? 'Medium (10%)' : 
                   length === 'long' ? 'Long (20%)' : 
                   length.charAt(0).toUpperCase() + length.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="card-body">
          <div className="summary-content">
            <div className="summary-text">
              {summaries[activeTab] || 'No summary available for this length.'}
            </div>
            
            <div className="summary-actions">
              <button
                onClick={() => copyToClipboard(summaries[activeTab], activeTab)}
                className="btn btn-secondary btn-sm"
                title="Copy summary to clipboard"
              >
                {copiedTab === activeTab ? (
                  <>
                    <Check size={16} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="summary-stats">
            <div className="stat-item">
              <span className="stat-label">Words:</span>
              <span className="stat-value">{getSummaryStats(summaries[activeTab] || '').words}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Sentences:</span>
              <span className="stat-value">{getSummaryStats(summaries[activeTab] || '').sentences}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Compression:</span>
              <span className="stat-value">{compressionRatio}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Extracted Text Section */}
      <div className="card extracted-text-card">
        <div className="card-header">
          <div className="extracted-text-header">
            <h4>Extracted Text</h4>
            <button
              onClick={() => setShowFullText(!showFullText)}
              className="btn btn-secondary btn-sm"
            >
              {showFullText ? (
                <>
                  <EyeOff size={16} />
                  Hide
                </>
              ) : (
                <>
                  <Eye size={16} />
                  Show Full Text
                </>
              )}
            </button>
          </div>
        </div>
        
        {showFullText && (
          <div className="card-body">
            <div className="extracted-text-content">
              <pre className="extracted-text">{extractedText}</pre>
              <div className="extracted-text-actions">
                <button
                  onClick={() => copyToClipboard(extractedText, 'fullText')}
                  className="btn btn-secondary btn-sm"
                  title="Copy full text to clipboard"
                >
                  {copiedTab === 'fullText' ? (
                    <>
                      <Check size={16} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      Copy Full Text
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Comparison */}
      <div className="card comparison-card">
        <div className="card-header">
          <h4>Summary Comparison</h4>
        </div>
        <div className="card-body">
          <div className="comparison-grid">
            {Object.entries(summaries).map(([length, summary]) => {
              const stats = getSummaryStats(summary);
              const compression = textLength > 0 ? 
                ((summary.length / textLength) * 100).toFixed(1) : 0;
              
              return (
                <div key={length} className="comparison-item">
                  <div className="comparison-header">
                    <h5>{length.charAt(0).toUpperCase() + length.slice(1)} Summary</h5>
                    <span className="compression-badge">{compression}% of original</span>
                  </div>
                  <div className="comparison-stats">
                    <span>{stats.words} words</span>
                    <span>•</span>
                    <span>{stats.sentences} sentences</span>
                  </div>
                  <div className="comparison-preview">
                    {summary.length > 150 ? summary.substring(0, 150) + '...' : summary}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryDisplay;