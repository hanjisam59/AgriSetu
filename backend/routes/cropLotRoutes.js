const express = require("express");
const multer = require("multer");
const path = require("path");
const { protect } = require("../middlewares/authMiddleware");
const {
  createDraft,
  updateCropLot,
  getMyCropLots,
  getCropLot,
  uploadImages,
  publishCropLot,
  getPublishedCropLots,
  deleteCropLot,
  markSold,
} = require("../controllers/cropLotController");

const router = express.Router();

// Multer configuration for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "image/jpeg" || file.mimetype === "image/png" || file.mimetype === "image/jpg") {
    cb(null, true);
  } else {
    cb(new Error("Only .png, .jpg and .jpeg format allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 5, // 5MB limit
  },
  fileFilter: fileFilter,
});

// Farmer Routes
router.post("/draft", protect, createDraft);
router.put("/:id", protect, updateCropLot);
router.get("/my-lots", protect, getMyCropLots);
router.post("/:id/upload", protect, upload.array("images", 5), uploadImages);
router.patch("/:id/publish", protect, publishCropLot);
router.patch("/:id/sold", protect, markSold);
router.delete("/:id", protect, deleteCropLot);

// Common/Buyer Routes
router.get("/published", protect, getPublishedCropLots);
router.get("/:id", protect, getCropLot);

module.exports = router;
