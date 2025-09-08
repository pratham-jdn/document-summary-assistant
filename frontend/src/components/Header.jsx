import React from 'react';
import { FileText } from 'lucide-react';
import './Header.css';

const Header = () => {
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
          
          <nav className="nav">
            <a href="#features" className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How it Works</a>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;