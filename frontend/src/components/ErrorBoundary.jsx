import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to console or error reporting service
    console.error('Error caught by boundary:', error.message || error.toString());
    console.error('Component stack:', errorInfo.componentStack);
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="container">
            <div className="error-content">
              <div className="error-icon">
                <AlertTriangle size={64} />
              </div>
              
              <h1>Oops! Something went wrong</h1>
              <p>
                We're sorry, but something unexpected happened. This error has been logged 
                and we'll work to fix it as soon as possible.
              </p>
              
              <div className="error-actions">
                <button onClick={this.handleReset} className="btn btn-primary">
                  <RefreshCw size={16} />
                  Try Again
                </button>
                <button onClick={this.handleReload} className="btn btn-secondary">
                  Reload Page
                </button>
              </div>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="error-details">
                  <summary>Error Details (Development Only)</summary>
                  <pre className="error-stack">
                    {this.state.error.toString()}
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>
          </div>
          
          <style jsx>{`
            .error-boundary {
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              background-color: var(--background-color);
              padding: var(--spacing-xl);
            }
            
            .error-content {
              text-align: center;
              max-width: 600px;
              background: var(--surface-color);
              padding: var(--spacing-2xl);
              border-radius: var(--radius-lg);
              box-shadow: var(--shadow-lg);
              border: 1px solid var(--border-color);
            }
            
            .error-icon {
              color: var(--error-color);
              margin-bottom: var(--spacing-lg);
            }
            
            .error-content h1 {
              color: var(--text-primary);
              margin-bottom: var(--spacing-md);
              font-size: 2rem;
            }
            
            .error-content p {
              color: var(--text-secondary);
              margin-bottom: var(--spacing-xl);
              line-height: 1.6;
            }
            
            .error-actions {
              display: flex;
              gap: var(--spacing-md);
              justify-content: center;
              margin-bottom: var(--spacing-xl);
            }
            
            .error-details {
              text-align: left;
              margin-top: var(--spacing-xl);
              padding: var(--spacing-lg);
              background: var(--background-color);
              border-radius: var(--radius-md);
              border: 1px solid var(--border-color);
            }
            
            .error-details summary {
              cursor: pointer;
              font-weight: 500;
              color: var(--text-primary);
              margin-bottom: var(--spacing-md);
            }
            
            .error-stack {
              background: #1e293b;
              color: #e2e8f0;
              padding: var(--spacing-md);
              border-radius: var(--radius-sm);
              font-size: 0.875rem;
              line-height: 1.4;
              overflow-x: auto;
              white-space: pre-wrap;
              word-wrap: break-word;
            }
            
            @media (max-width: 768px) {
              .error-content {
                padding: var(--spacing-xl);
              }
              
              .error-content h1 {
                font-size: 1.5rem;
              }
              
              .error-actions {
                flex-direction: column;
              }
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;