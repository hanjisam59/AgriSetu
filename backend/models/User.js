const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Buyer categories supported by the platform.
const BUYER_TYPES = [
  "Retailer",
  "Wholesaler",
  "Processor",
  "Exporter",
  "Distributor",
];

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: {
        values: ["farmer", "buyer"],
        message: "Role must be either farmer or buyer",
      },
    },

    // Farmer-only
    fullName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "farmer";
      },
    },
    village: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "farmer";
      },
    },

    // Buyer-only
    businessName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "buyer";
      },
    },
    contactPerson: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "buyer";
      },
    },
    businessLocation: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "buyer";
      },
    },
    buyerType: {
      type: String,
      enum: {
        values: BUYER_TYPES,
        message: "Invalid buyer type",
      },
      required: function () {
        return this.role === "buyer";
      },
    },

    // Common
    mobile: {
      type: String,
      required: [true, "Mobile number is required"],
      trim: true,
      unique: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    district: {
      type: String,
      required: [true, "District is required"],
      trim: true,
    },
    state: {
      type: String,
      trim: true,
      default: "Maharashtra",
    },
  },
  { timestamps: true }
);

// Hash the password before saving, only when it has changed.
// The isModified guard prevents re-hashing an already-hashed value.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

const User = mongoose.model("User", userSchema);

module.exports = User;
module.exports.BUYER_TYPES = BUYER_TYPES;
