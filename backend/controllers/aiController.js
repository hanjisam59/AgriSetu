const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const QualityAnalysis = require('../models/QualityAnalysis');

const removeTemporaryUpload = (file) => {
  if (!file?.path || !fs.existsSync(file.path)) return;

  try {
    fs.unlinkSync(file.path);
  } catch (error) {
    console.error('AI image cleanup failed:', error.message);
  }
};

exports.analyzeCropQuality = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }

    const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
    
    const formData = new FormData();
    formData.append('file', fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const response = await axios.post(`${ML_SERVICE_URL}/predict`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000,
    });
    removeTemporaryUpload(req.file);

    const prediction = response.data;
    if (
      prediction?.success !== true ||
      typeof prediction.predicted_class !== 'string' ||
      !prediction.predicted_class.trim() ||
      typeof prediction.confidence !== 'number' ||
      !Number.isFinite(prediction.confidence) ||
      prediction.confidence < 0 ||
      prediction.confidence > 1
    ) {
      return res.status(502).json({
        success: false,
        message: 'ML service returned an invalid prediction response'
      });
    }

    const result = {
      label: prediction.predicted_class,
      confidence: prediction.confidence * 100,
      timestamp: new Date().toISOString(),
      disclaimer: 'This is an estimate from a visual image classifier, not a verified agricultural diagnosis.'
    };

    await QualityAnalysis.create({
      farmer: req.user.id,
      confidence: result.confidence,
      label: result.label,
      disclaimer: result.disclaimer,
      analyzedAt: new Date()
    });

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('AI Analysis Error:', error.message);
    removeTemporaryUpload(req.file);

    if (error.response) {
      const status = [400, 413, 415, 503].includes(error.response.status)
        ? error.response.status
        : 502;
      const message = error.response.data?.detail || 'ML service could not analyze this image';
      return res.status(status).json({ success: false, message });
    }

    return res.status(503).json({
      success: false,
      message: 'ML service unavailable. Please try again later.'
    });
  }
};

exports.getAnalysisHistory = async (req, res) => {
  try {
    const history = await QualityAnalysis.find({ farmer: req.user.id })
      .sort({ analyzedAt: -1 })
      .limit(10);
    
    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
