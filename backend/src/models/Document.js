const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: true
  },
  extractedText: {
    type: String,
    required: true
  },
  summaries: {
    short: String,
    medium: String,
    long: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Document', DocumentSchema);