import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';
import './FileUpload.css';

const FileUpload = ({ onUploadSuccess, onUploadStart, onUploadError, isProcessing }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors.some(e => e.code === 'file-too-large')) {
        setError('File is too large. Maximum size is 10MB.');
      } else if (rejection.errors.some(e => e.code === 'file-invalid-type')) {
        setError('Invalid file type. Please upload a PDF or image file (PNG, JPG, JPEG).');
      } else {
        setError('File upload failed. Please try again.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
    disabled: isProcessing
  });

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first.');
      return;
    }

    setError('');
    setUploadProgress(0);
    onUploadStart();

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes timeout
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        },
      });

      if (response.data.success) {
        onUploadSuccess(response.data.data);
        setSelectedFile(null);
        setUploadProgress(0);
      } else {
        throw new Error(response.data.error || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err.message || err.toString());
      
      let errorMessage = 'Upload failed. Please try again.';
      
      if (err.code === 'ECONNABORTED') {
        errorMessage = 'Upload timeout. Please try with a smaller file or check your connection.';
      } else if (err.response?.data?.error) {
        errorMessage = typeof err.response.data.error === 'string' ? err.response.data.error : 'Server error occurred.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      onUploadError();
      setUploadProgress(0);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setError('');
    setUploadProgress(0);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="file-upload">
      <div className="card">
        <div className="card-header">
          <h3>Upload Your Document</h3>
          <p>Support for PDF files and images (PNG, JPG, JPEG) up to 10MB</p>
        </div>
        
        <div className="card-body">
          {!selectedFile ? (
            <div
              {...getRootProps()}
              className={`dropzone ${isDragActive ? 'dropzone-active' : ''} ${isProcessing ? 'dropzone-disabled' : ''}`}
            >
              <input {...getInputProps()} />
              <div className="dropzone-content">
                <Upload size={48} className="dropzone-icon" />
                <div className="dropzone-text">
                  {isDragActive ? (
                    <p>Drop your file here...</p>
                  ) : (
                    <>
                      <p><strong>Click to upload</strong> or drag and drop</p>
                      <p className="dropzone-subtitle">PDF, PNG, JPG, JPEG (max 10MB)</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="file-selected">
              <div className="file-info">
                <File size={24} className="file-icon" />
                <div className="file-details">
                  <p className="file-name">{selectedFile.name}</p>
                  <p className="file-size">{formatFileSize(selectedFile.size)}</p>
                </div>
                {!isProcessing && (
                  <button
                    onClick={removeFile}
                    className="btn btn-secondary btn-sm remove-file"
                    aria-label="Remove file"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              
              {isProcessing && uploadProgress > 0 && (
                <div className="progress-container">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <span className="progress-text">{uploadProgress}%</span>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {selectedFile && !isProcessing && (
            <div className="upload-actions">
              <button
                onClick={handleUpload}
                className="btn btn-primary btn-lg"
                disabled={isProcessing}
              >
                <Upload size={20} />
                Upload & Analyze Document
              </button>
            </div>
          )}

          {isProcessing && (
            <div className="processing-status">
              <div className="processing-content">
                <div className="spinner"></div>
                <div className="processing-text">
                  <p><strong>Processing your document...</strong></p>
                  <p>This may take a few moments depending on the file size and complexity.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="upload-tips">
        <h4>Tips for better results:</h4>
        <ul>
          <li>Use high-quality scans for image files</li>
          <li>Ensure text is clearly visible and not blurry</li>
          <li>PDF files with selectable text work best</li>
          <li>Avoid files with complex layouts or multiple columns</li>
        </ul>
      </div>
    </div>
  );
};

export default FileUpload;