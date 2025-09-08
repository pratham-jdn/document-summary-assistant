const fs = require('fs');
const pdf = require('pdf-parse');
const { createWorker } = require('tesseract.js');
const logger = require('./logger');

/**
 * Extract text from PDF using pdf-parse
 * @param {string} filePath - Path to the PDF file
 * @returns {Promise<string>} - Extracted text
 */
async function extractFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    
    if (data && data.text && data.text.trim().length > 0) {
      logger.info(`Successfully extracted ${data.text.length} characters from PDF`);
      return data.text.trim();
    }
    
    logger.warn('PDF appears to be empty or contains no extractable text');
    return '';
  } catch (error) {
    logger.error('PDF extraction failed:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

/**
 * Extract text from image using OCR (Tesseract.js)
 * @param {string} filePath - Path to the image file
 * @returns {Promise<string>} - Extracted text
 */
async function extractFromImage(filePath) {
  let worker;
  try {
    logger.info('Starting OCR process for image');
    worker = await createWorker();
    
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    
    // Configure OCR for better accuracy
    await worker.setParameters({
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?;:()-[]{}"\'/\\@#$%^&*+=<>|~`',
      preserve_interword_spaces: '1',
    });
    
    const { data: { text, confidence } } = await worker.recognize(filePath);
    
    await worker.terminate();
    
    logger.info(`OCR completed with confidence: ${confidence}%`);
    
    if (confidence < 30) {
      logger.warn('Low OCR confidence, text quality may be poor');
    }
    
    return text ? text.trim() : '';
  } catch (error) {
    if (worker) {
      try {
        await worker.terminate();
      } catch (terminateError) {
        logger.error('Error terminating OCR worker:', terminateError);
      }
    }
    logger.error('OCR extraction failed:', error);
    throw new Error('Failed to extract text from image');
  }
}

/**
 * Main text extraction function
 * @param {string} filePath - Path to the file
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<string>} - Extracted text
 */
async function extractText(filePath, mimeType) {
  try {
    logger.info(`Extracting text from file: ${filePath}, type: ${mimeType}`);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found');
    }
    
    let extractedText = '';
    
    // Handle PDF files
    if (mimeType === 'application/pdf' || filePath.toLowerCase().endsWith('.pdf')) {
      try {
        extractedText = await extractFromPDF(filePath);
        
        // If PDF extraction yields no text, try OCR as fallback
        if (!extractedText || extractedText.length < 10) {
          logger.info('PDF extraction yielded minimal text, trying OCR fallback');
          extractedText = await extractFromImage(filePath);
        }
      } catch (pdfError) {
        logger.warn('PDF extraction failed, falling back to OCR:', pdfError.message);
        extractedText = await extractFromImage(filePath);
      }
    }
    // Handle image files
    else if (mimeType.startsWith('image/')) {
      extractedText = await extractFromImage(filePath);
    }
    else {
      throw new Error(`Unsupported file type: ${mimeType}`);
    }
    
    // Clean up extracted text
    extractedText = cleanText(extractedText);
    
    logger.info(`Text extraction completed. Length: ${extractedText.length} characters`);
    return extractedText;
    
  } catch (error) {
    logger.error('Text extraction failed:', error);
    throw error;
  }
}

/**
 * Clean and normalize extracted text
 * @param {string} text - Raw extracted text
 * @returns {string} - Cleaned text
 */
function cleanText(text) {
  if (!text) return '';
  
  return text
    // Remove excessive whitespace
    .replace(/\s+/g, ' ')
    // Remove special characters that might interfere with processing
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '')
    // Normalize line breaks
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove excessive line breaks
    .replace(/\n{3,}/g, '\n\n')
    // Trim whitespace
    .trim();
}

module.exports = {
  extractText,
  extractFromPDF,
  extractFromImage,
  cleanText
};