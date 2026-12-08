const mongoose = require("mongoose");

const cropLotSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Step 1: Crop Information
    crop: {
      type: String,
      required: [function() { return this.status === 'published'; }, "Crop name is required"],
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [function() { return this.status === 'published'; }, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    unit: {
      type: String,
      required: [function() { return this.status === 'published'; }, "Unit is required"],
      enum: ["tonnes", "quintals", "kg"],
      default: "tonnes",
    },
    quality: {
      type: String,
      enum: ["Grade A", "Grade B", "Grade C", "Pending"],
      default: "Pending",
    },
    location: {
      type: String,
      required: [function() { return this.status === 'published'; }, "Location is required"],
      trim: true,
    },
    state: {
      type: String,
      default: "Maharashtra",
    },
    // Step 2: Selling Constraints
    availableFrom: {
      type: Date,
      required: [function() { return this.status === 'published'; }, "Availability date is required"],
    },
    sellingDeadline: {
      type: Date,
      required: [function() { return this.status === 'published'; }, "Selling deadline is required"],
      validate: {
        validator: function (value) {
          if (this.status === 'draft' && !value) return true;
          return !this.availableFrom || value >= this.availableFrom;
        },
        message: "Selling deadline must be after availability date",
      },
    },
    storageAvailable: {
      type: Boolean,
      default: false,
    },
    maxWaitingPeriod: {
      type: String,
      trim: true,
    },
    minAcceptablePrice: {
      type: Number,
      required: [function() { return this.status === 'published'; }, "Minimum acceptable price is required"],
      min: [0, "Price cannot be negative"],
    },
    indicativePrice: {
      type: Number,
      min: [0, "Price cannot be negative"],
    },
    // Step 3: Images & ML
    images: [
      {
        type: String, // URL or storage reference
      },
    ],
    mlAnalysis: {
      status: {
        type: String,
        enum: ["pending", "completed", "failed"],
        default: "pending",
      },
      prediction: String,
      confidence: Number,
      analyzedAt: Date,
      error: String,
    },
    // Status
    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
    },
  },
  { timestamps: true }
);

// Indexes
cropLotSchema.index({ farmer: 1 });
cropLotSchema.index({ status: 1 });
cropLotSchema.index({ crop: 1 });

const CropLot = mongoose.model("CropLot", cropLotSchema);

module.exports = CropLot;
