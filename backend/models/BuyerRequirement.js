const mongoose = require("mongoose");

// Units supported across the platform (mirrors CropLot.unit).
const REQUIREMENT_UNITS = ["tonnes", "quintals", "kg"];

// Lifecycle of a posted buyer requirement.
const REQUIREMENT_STATUSES = ["ACTIVE", "FULFILLED", "CANCELLED"];

const buyerRequirementSchema = new mongoose.Schema(
  {
    // Owner of the requirement. Always derived from the verified JWT.
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    crop: {
      type: String,
      required: [true, "Crop name is required"],
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
      default: "",
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    unit: {
      type: String,
      enum: {
        values: REQUIREMENT_UNITS,
        message: "Invalid unit",
      },
      default: "tonnes",
    },
    quality: {
      type: String,
      trim: true,
      default: "Grade A",
    },
    // Preferred location is stored as free text (Maharashtra-focused).
    location: {
      type: String,
      required: [true, "Preferred location is required"],
      trim: true,
    },
    state: {
      type: String,
      trim: true,
      default: "Maharashtra",
    },
    targetPrice: {
      type: Number,
      required: [true, "Target price is required"],
      min: [0, "Target price cannot be negative"],
    },
    requiredBy: {
      type: String,
      trim: true,
    },
    additionalRequirements: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: REQUIREMENT_STATUSES,
        message: "Invalid status",
      },
      default: "ACTIVE",
    },
    // Number of distinct farmers notified when the requirement was posted.
    matchCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Indexes
buyerRequirementSchema.index({ buyer: 1, createdAt: -1 });
buyerRequirementSchema.index({ status: 1 });
buyerRequirementSchema.index({ crop: 1 });

const BuyerRequirement = mongoose.model(
  "BuyerRequirement",
  buyerRequirementSchema
);

module.exports = BuyerRequirement;
module.exports.REQUIREMENT_UNITS = REQUIREMENT_UNITS;
module.exports.REQUIREMENT_STATUSES = REQUIREMENT_STATUSES;
