const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const { BUYER_TYPES } = User;

const MIN_PASSWORD_LENGTH = 8;

// Whitelist the fields that are safe to send to clients.
// Never include password / password hash.
const sanitizeUser = (user) => ({
  id: user._id,
  _id: user._id,
  role: user.role,
  fullName: user.fullName,
  businessName: user.businessName,
  contactPerson: user.contactPerson,
  mobile: user.mobile,
  email: user.email,
  village: user.village,
  businessLocation: user.businessLocation,
  district: user.district,
  state: user.state,
  buyerType: user.buyerType,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const sendError = (res, status, message) =>
  res.status(status).json({ success: false, message });

const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    const error = new Error("Authentication is not configured");
    error.code = "JWT_SECRET_MISSING";
    throw error;
  }

  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "4d" }
  );
};

const handleDuplicateKey = (res, error) => {
  if (error && error.code === 11000) {
    const field =
      error.keyPattern && error.keyPattern.mobile ? "mobile" : "email";
    return sendError(
      res,
      409,
      field === "mobile"
        ? "An account with this mobile number already exists"
        : "An account with this email address already exists"
    );
  }
  return false;
};

const handleValidationError = (res, error) => {
  if (error && error.name === "ValidationError") {
    const firstKey = Object.keys(error.errors || {})[0];
    const message = firstKey
      ? error.errors[firstKey].message
      : "Validation failed";
    return sendError(res, 400, message);
  }
  return false;
};

const handleServerError = (res, error) => {
  if (error && error.code === "JWT_SECRET_MISSING") {
    return sendError(res, 500, "Server authentication is misconfigured");
  }
  console.error("Auth error:", error.message);
  return sendError(res, 500, "Internal server error");
};

const signup = async (req, res, role) => {
  try {
    const {
      fullName,
      businessName,
      contactPerson,
      mobile,
      email,
      password,
      village,
      businessLocation,
      district,
      state,
      buyerType,
    } = req.body || {};

    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      return sendError(
        res,
        400,
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`
      );
    }

    const payload = {
      role,
      mobile,
      email,
      password,
      district,
      state,
    };

    if (role === "farmer") {
      payload.fullName = fullName;
      payload.village = village;
    } else if (role === "buyer") {
      payload.businessName = businessName;
      payload.contactPerson = contactPerson;
      payload.businessLocation = businessLocation;
      payload.buyerType = buyerType;
    }

    const user = await User.create(payload);
    const token = createToken(user);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (handleDuplicateKey(res, error)) return;
    if (handleValidationError(res, error)) return;
    return handleServerError(res, error);
  }
};

const login = async (req, res, expectedRole) => {
  try {
    const { identifier, password } = req.body || {};

    if (!identifier || !password) {
      return sendError(res, 400, "Please provide your email/mobile and password");
    }

    const trimmed = String(identifier).trim();
    const query = trimmed.includes("@")
      ? { email: trimmed.toLowerCase() }
      : { mobile: trimmed };

    const user = await User.findOne(query).select("+password");

    if (!user) {
      return sendError(res, 401, "Invalid credentials");
    }

    if (expectedRole && user.role !== expectedRole) {
      return sendError(
        res,
        403,
        expectedRole === "farmer"
          ? "This account is registered as a buyer. Please use the Buyer login."
          : "This account is registered as a farmer. Please use the Farmer login."
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return sendError(res, 401, "Invalid credentials");
    }

    const token = createToken(user);

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return handleServerError(res, error);
  }
};

const farmerSignup = (req, res) => signup(req, res, "farmer");
const buyerSignup = (req, res) => signup(req, res, "buyer");
const farmerLogin = (req, res) => login(req, res, "farmer");
const buyerLogin = (req, res) => login(req, res, "buyer");

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    return res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return handleServerError(res, error);
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 404, "User not found");
    }

    const BuyerRequirement = require("../models/BuyerRequirement");
    const requirements = await BuyerRequirement.find({
      buyer: user._id,
      status: "ACTIVE",
    }).sort("-createdAt");

    const profile = sanitizeUser(user);
    return res.json({
      success: true,
      user: profile,
      requirements,
    });
  } catch (error) {
    return handleServerError(res, error);
  }
};

module.exports = {
  farmerSignup,
  buyerSignup,
  farmerLogin,
  buyerLogin,
  getMe,
  getUserProfile,
  sanitizeUser,
  MIN_PASSWORD_LENGTH,
};
