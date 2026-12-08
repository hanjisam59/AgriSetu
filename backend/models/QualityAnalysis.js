const mongoose = require('mongoose');

const qualityAnalysisSchema = new mongoose.Schema({
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  crop: {
    type: String,
  },
  condition: {
    type: String,
  },
  confidence: {
    type: Number,
    required: true
  },
  label: String,
  notes: String,
  disclaimer: String,
  analyzedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

qualityAnalysisSchema.index({ farmer: 1, analyzedAt: -1 });

module.exports = mongoose.model('QualityAnalysis', qualityAnalysisSchema);
