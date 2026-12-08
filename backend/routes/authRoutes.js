const express = require("express");

const {
  farmerSignup,
  buyerSignup,
  farmerLogin,
  buyerLogin,
  getMe,
  getUserProfile,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

// Registration
router.post("/farmer/signup", farmerSignup);
router.post("/buyer/signup", buyerSignup);

// Login
router.post("/farmer/login", farmerLogin);
router.post("/buyer/login", buyerLogin);

// Current authenticated user
router.get("/me", protect, getMe);

// Public user profile (e.g. buyer profile for farmers)
router.get("/users/:id", protect, getUserProfile);

module.exports = router;
