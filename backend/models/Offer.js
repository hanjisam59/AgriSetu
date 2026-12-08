const mongoose = require("mongoose");

const OFFER_ROLES = ["farmer", "buyer"];
const OFFER_STATUSES = [
  "Pending",
  "Negotiating",
  "Accepted",
  "Rejected",
  "Completed",
  "Expired",
];

const negotiationEntrySchema = new mongoose.Schema(
  {
    role: { type: String, enum: OFFER_ROLES },
    author: { type: String, trim: true },
    message: { type: String, trim: true },
    price: { type: Number, min: 0 },
    quantity: { type: Number, min: 0 },
    timestamp: { type: String, trim: true },
  },
  { _id: true }
);

const offerSchema = new mongoose.Schema(
  {
    // The crop lot this offer is about. The recipient is always derived from
    // this lot's owner on the server, never from client-supplied ids.
    // Buyer-initiated offers are always anchored to a lot. Farmer-initiated
    // offers answer a buyer's requirement, which references no lot, so the
    // reference is only mandatory for buyers.
    cropLot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CropLot",
      required: function () {
        return this.fromRole === "buyer";
      },
    },
    // Sender.
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fromRole: { type: String, enum: OFFER_ROLES, required: true },
    // Recipient (the crop lot's owner for buyer-initiated offers).
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    toRole: { type: String, enum: OFFER_ROLES, required: true },

    // Offer details.
    crop: { type: String, trim: true },
    variety: { type: String, trim: true },
    quality: { type: String, trim: true },
    quantity: {
      type: Number,
      required: [true, "Offered quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    unit: {
      type: String,
      enum: ["tonnes", "quintals", "kg"],
      default: "tonnes",
    },
    pricePerQuintal: {
      type: Number,
      required: [true, "Price per quintal is required"],
      min: [0, "Price cannot be negative"],
    },
    totalValue: { type: Number, min: 0 },
    deliveryDate: { type: String, trim: true },
    deliveryLocation: { type: String, trim: true },
    message: { type: String, trim: true },

    status: {
      type: String,
      enum: OFFER_STATUSES,
      default: "Pending",
    },
    negotiation: [negotiationEntrySchema],
  },
  { timestamps: true }
);

// Read paths: offers a user received, and offers a user sent.
offerSchema.index({ to: 1, createdAt: -1 });
offerSchema.index({ from: 1, createdAt: -1 });
offerSchema.index({ cropLot: 1 });

const Offer = mongoose.model("Offer", offerSchema);

module.exports = Offer;
