const CropLot = require("../models/CropLot");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

// Create a new crop lot draft
exports.createDraft = async (req, res) => {
  try {
    const cropLotData = {
      ...req.body,
      farmer: req.user.id,
      status: "draft",
    };

    const cropLot = await CropLot.create(cropLotData);

    res.status(201).json({
      success: true,
      data: cropLot,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update an existing crop lot
exports.updateCropLot = async (req, res) => {
  try {
    let cropLot = await CropLot.findById(req.params.id);

    if (!cropLot) {
      return res.status(404).json({
        success: false,
        message: "Crop lot not found",
      });
    }

    // Make sure the authenticated user is the owner (buyers can never
    // modify a farmer's listing).
    if (cropLot.farmer.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to update this crop lot",
      });
    }

    cropLot = await CropLot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: cropLot,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all crop lots for the authenticated farmer
exports.getMyCropLots = async (req, res) => {
  try {
    // Only farmers own crop lots. Without this check a non-farmer token
    // (e.g. a buyer's) would simply match nothing and return `success: true`
    // with an empty list, which the farmer UI cannot tell apart from "this
    // farmer has no crops" - it would silently render "No crops added yet".
    // Failing loudly lets the UI show a real error instead.
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        success: false,
        message: "Only farmers can view their own crop lots",
      });
    }

    const cropLots = await CropLot.find({ farmer: req.user.id }).sort("-createdAt");

    res.status(200).json({
      success: true,
      count: cropLots.length,
      data: cropLots,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get a single crop lot by ID
exports.getCropLot = async (req, res) => {
  try {
    const cropLot = await CropLot.findById(req.params.id).populate("farmer", "fullName mobile email");

    if (!cropLot) {
      return res.status(404).json({
        success: false,
        message: "Crop lot not found",
      });
    }

    // Authorization: Farmer can see their own, Buyer can see published
    if (
      cropLot.farmer._id.toString() !== req.user.id &&
      cropLot.status !== "published" &&
      req.user.role !== "buyer"
    ) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to view this crop lot",
      });
    }

    res.status(200).json({
      success: true,
      data: cropLot,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Upload images and trigger ML analysis
exports.uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one image",
      });
    }

    const cropLotId = req.params.id;
    let cropLot = await CropLot.findById(cropLotId);

    if (!cropLot) {
      return res.status(404).json({
        success: false,
        message: "Crop lot not found",
      });
    }

    // Save image URLs
    const imageUrls = req.files.map((file) => `/uploads/${file.filename}`);
    cropLot.images = [...cropLot.images, ...imageUrls];
    cropLot.mlAnalysis.status = "pending";
    await cropLot.save();

    // Trigger ML Analysis (Async)
    analyzeCropQuality(cropLot._id, req.files[0].path);

    res.status(200).json({
      success: true,
      data: cropLot,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Helper to handle ML Inference
async function analyzeCropQuality(cropLotId, imagePath) {
  try {
    const fullPath = fs.existsSync(imagePath)
      ? imagePath
      : path.resolve(__dirname, "..", imagePath);

    if (!fs.existsSync(fullPath)) {
      throw new Error(`Image file not found at ${fullPath}`);
    }

    const formData = new FormData();
    formData.append("file", fs.createReadStream(fullPath), {
      filename: path.basename(fullPath),
    });

    const response = await axios.post(`${ML_SERVICE_URL}/predict`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000,
    });

    if (response.data && response.data.success) {
      const predictedClass =
        response.data.predicted_class || response.data.prediction;
      const isHealthy = predictedClass.toLowerCase().includes("healthy");
      const grade = isHealthy ? "Grade A" : "Grade C";

      await CropLot.findByIdAndUpdate(cropLotId, {
        "mlAnalysis.status": "completed",
        "mlAnalysis.prediction": predictedClass,
        "mlAnalysis.confidence": response.data.confidence,
        "mlAnalysis.analyzedAt": new Date(),
        quality: grade,
      });
    } else {
      throw new Error("ML service returned unsuccessful response");
    }
  } catch (error) {
    console.error("ML Inference Error:", error.message);
    const errorMsg = error.response?.data?.detail || error.message;
    await CropLot.findByIdAndUpdate(cropLotId, {
      "mlAnalysis.status": "failed",
      "mlAnalysis.error": errorMsg,
    });
  }
}

// Publish the crop lot
exports.publishCropLot = async (req, res) => {
  try {
    let cropLot = await CropLot.findById(req.params.id);

    if (!cropLot) {
      return res.status(404).json({
        success: false,
        message: "Crop lot not found",
      });
    }

    if (cropLot.farmer.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    cropLot.status = "published";
    await cropLot.save();

    res.status(200).json({
      success: true,
      data: cropLot,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all published crop lots (for buyers)
exports.getPublishedCropLots = async (req, res) => {
  try {
    const cropLots = await CropLot.find({ status: "published" })
      .populate("farmer", "fullName mobile email")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: cropLots.length,
      data: cropLots,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete a crop lot
exports.deleteCropLot = async (req, res) => {
  try {
    const cropLot = await CropLot.findById(req.params.id);

    if (!cropLot) {
      return res.status(404).json({
        success: false,
        message: "Crop lot not found",
      });
    }

    if (cropLot.farmer.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to delete this crop lot",
      });
    }

    await cropLot.deleteOne();

    res.status(200).json({
      success: true,
      message: "Crop lot deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Mark a crop lot as sold
exports.markSold = async (req, res) => {
  try {
    let cropLot = await CropLot.findById(req.params.id);

    if (!cropLot) {
      return res.status(404).json({
        success: false,
        message: "Crop lot not found",
      });
    }

    if (cropLot.farmer.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    cropLot.status = "closed";
    await cropLot.save();

    res.status(200).json({
      success: true,
      data: cropLot,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
