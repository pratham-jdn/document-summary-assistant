import React from 'react';
import { Heart } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Document Summary Assistant</h4>
            <p>
              Transform your documents into intelligent summaries using cutting-edge AI technology.
              Fast, accurate, and secure document processing.
            </p>
          </div>
          
          <div className="footer-section">
            <h4>Features</h4>
            <ul className="footer-links">
              <li>PDF Text Extraction</li>
              <li>OCR for Images</li>
              <li>AI-Powered Summaries</li>
              <li>Multiple Summary Lengths</li>
              <li>Secure Processing</li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Technology</h4>
            <ul className="footer-links">
              <li>React & Vite</li>
              <li>Node.js & Express</li>
              <li>OpenAI GPT</li>
              <li>Tesseract.js OCR</li>
              <li>PDF-Parse</li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>About</h4>
            <p>
              Built with modern web technologies to provide fast, secure, and accurate document processing. 
              Your documents are processed locally and not stored permanently.
            </p>
          </div>
        </div>
        
        <div className="footer-bottom">
          <div className="footer-copyright">
            <p>
              © {currentYear} Document Summary Assistant. Made with{' '}
              <Heart size={16} className="heart-icon" /> for better document processing.
            </p>
          </div>
          
          <div className="footer-legal">
            <a href="#privacy" className="legal-link">Privacy Policy</a>
            <a href="#terms" className="legal-link">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;