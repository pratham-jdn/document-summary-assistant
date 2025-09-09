const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Joi = require('joi');

const { extractText } = require('../utils/textExtractor');
const { generateAllSummaries } = require('../utils/summarizer');
const Document = require('../models/Document');
const logger = require('../utils/logger');

const router = express.Router();

// Ensure uploads directory exists (use /tmp on Vercel)
const defaultUpload = process.env.VERCEL ? '/tmp/uploads' : path.join(__dirname, '../../uploads');
const UPLOAD_DIR = process.env.UPLOAD_DIR || defaultUpload;
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp and random string
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const extension = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${extension}`);
  }
});

// File filter for allowed types
const fileFilter = (req, file, cb) => {
  const allowedTypes = (process.env.ALLOWED_FILE_TYPES || 'application/pdf,image/png,image/jpeg,image/jpg').split(',');
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
    files: 1
  }
});

// Validation schema
const uploadSchema = Joi.object({
  summaryLength: Joi.string().valid('short', 'medium', 'long', 'all').default('all')
});

/**
 * Clean up uploaded file
 * @param {string} filePath - Path to file to delete
 */
function cleanupFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      logger.info(`Cleaned up file: ${filePath}`);
    }
  } catch (error) {
    logger.error(`Failed to cleanup file ${filePath}:`, error);
  }
}

/**
 * Main upload and process route
 */
router.post('/', upload.single('file'), async (req, res) => {
  const startTime = Date.now();
  let filePath = null;
  
  try {
    // Validate request
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    filePath = req.file.path;
    
    // Validate query parameters
    const { error, value } = uploadSchema.validate(req.query);
    if (error) {
      cleanupFile(filePath);
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    const { summaryLength } = value;

    logger.info(`Processing file: ${req.file.originalname} (${req.file.size} bytes)`);

    // Extract text from document
    logger.info('Starting text extraction...');
    const extractedText = await extractText(filePath, req.file.mimetype);
    
    if (!extractedText || extractedText.trim().length === 0) {
      cleanupFile(filePath);
      return res.status(400).json({
        success: false,
        error: 'No text could be extracted from the document. Please ensure the document contains readable text.'
      });
    }

    logger.info(`Extracted ${extractedText.length} characters of text`);

    // Generate summaries
    logger.info('Starting summary generation...');
    const summaries = await generateAllSummaries(extractedText);
    
    const processingTime = Date.now() - startTime;
    
    // Prepare response data
    const responseData = {
      success: true,
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        textLength: extractedText.length,
        extractedText: extractedText.length > 1000 ? 
          extractedText.substring(0, 1000) + '...' : 
          extractedText,
        summaries,
        processingTime,
        timestamp: new Date().toISOString()
      }
    };

    // Save to database if MongoDB is configured
    if (process.env.MONGO_URI) {
      try {
        const document = new Document({
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          fileSize: req.file.size,
          extractedText,
          textLength: extractedText.length,
          summaries,
          processingTime,
          status: 'completed',
          metadata: {
            userAgent: req.get('User-Agent'),
            ipAddress: req.ip,
            processingMethod: {
              textExtraction: req.file.mimetype === 'application/pdf' ? 'pdf-parse' : 'ocr',
              summarization: process.env.OPENAI_API_KEY ? 'openai' : 'fallback'
            }
          }
        });

        const savedDoc = await document.save();
        responseData.data.documentId = savedDoc._id;
        logger.info(`Document saved to database with ID: ${savedDoc._id}`);
      } catch (dbError) {
        logger.error('Failed to save document to database:', dbError);
        // Continue without database save
      }
    }

    // Clean up uploaded file
    cleanupFile(filePath);

    logger.info(`Document processing completed in ${processingTime}ms`);
    
    res.json(responseData);

  } catch (error) {
    logger.error('Document processing failed:', error);
    
    // Clean up uploaded file on error
    if (filePath) {
      cleanupFile(filePath);
    }

    // Update document status in database if it exists
    if (process.env.MONGO_URI && req.file) {
      try {
        await Document.findOneAndUpdate(
          { filename: req.file.filename },
          { 
            status: 'failed',
            error: error.message,
            processingTime: Date.now() - startTime
          }
        );
      } catch (dbError) {
        logger.error('Failed to update document status in database:', dbError);
      }
    }

    // Determine appropriate error response
    let statusCode = 500;
    let errorMessage = 'Internal server error during document processing';

    if (error.message.includes('File too large')) {
      statusCode = 413;
      errorMessage = 'File too large. Maximum size is 10MB.';
    } else if (error.message.includes('Unsupported file type')) {
      statusCode = 400;
      errorMessage = 'Unsupported file type. Please upload a PDF or image file.';
    } else if (error.message.includes('No text could be extracted')) {
      statusCode = 400;
      errorMessage = 'No readable text found in the document.';
    } else if (error.message.includes('Failed to extract text')) {
      statusCode = 422;
      errorMessage = 'Unable to process the document. Please ensure it\'s a valid PDF or image file.';
    }

    res.status(statusCode).json({
      success: false,
      error: errorMessage,
      ...(process.env.NODE_ENV === 'development' && { details: error.message })
    });
  }
});

/**
 * Get processing statistics (if database is configured)
 */
router.get('/stats', async (req, res) => {
  try {
    if (!process.env.MONGO_URI) {
      return res.status(503).json({
        success: false,
        error: 'Statistics not available - database not configured'
      });
    }

    const stats = await Document.getProcessingStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Failed to get processing statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve statistics'
    });
  }
});

module.exports = router;