const mongoose = require("mongoose");

const NOTIFICATION_ROLES = ["farmer", "buyer"];

const notificationSchema = new mongoose.Schema(
  {
    // Recipient. Always the target user's id, never a client-supplied value.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: {
        values: NOTIFICATION_ROLES,
        message: "Invalid notification role",
      },
      required: true,
    },
    category: {
      type: String,
      trim: true,
      default: "System",
    },
    type: {
      type: String,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
    },
    icon: {
      type: String,
      trim: true,
      default: "bell",
    },
    read: {
      type: Boolean,
      default: false,
    },
    // Optional references for traceability / navigation.
    requirement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BuyerRequirement",
    },
    cropLot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CropLot",
    },
    offer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
    },
  },
  { timestamps: true }
);

// Read paths
notificationSchema.index({ user: 1, createdAt: -1 });

// Idempotency: at most one notification per (user, requirement, type).
// Only applies to notifications that carry a requirement reference, so
// other notification kinds are unaffected.
notificationSchema.index(
  { user: 1, requirement: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { requirement: { $exists: true } },
  }
);

// Idempotency: at most one notification per (user, offer, type). Only applies
// to notifications that carry an offer reference.
notificationSchema.index(
  { user: 1, offer: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { offer: { $exists: true } },
  }
);

const Notification = mongoose.model("Notification", notificationSchema);

module.exports = Notification;
