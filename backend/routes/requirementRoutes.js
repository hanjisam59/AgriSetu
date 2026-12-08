const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const {
  createRequirement,
  getMyRequirements,
  getActiveRequirements,
  getRequirement,
  updateRequirement,
  cancelRequirement,
} = require("../controllers/requirementController");

const router = express.Router();

// Buyer requirement CRUD. Ownership is always derived from the JWT (req.user).
router.post("/", protect, createRequirement);
router.get("/my", protect, getMyRequirements);
router.get("/active", protect, getActiveRequirements);
router.get("/:id", protect, getRequirement);
router.patch("/:id", protect, updateRequirement);
router.delete("/:id", protect, cancelRequirement);

module.exports = router;
