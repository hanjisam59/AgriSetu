const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const {
  createOffer,
  getMyOffers,
  getOffer,
  updateOfferStatus,
  addCounterOffer,
} = require("../controllers/offerController");

const router = express.Router();

// Offers between buyers and farmers. The authenticated user is always taken
// from the JWT; the recipient is derived from the referenced crop lot.
router.post("/", protect, createOffer);
router.get("/my", protect, getMyOffers);
router.get("/:id", protect, getOffer);
router.patch("/:id/status", protect, updateOfferStatus);
router.patch("/:id/counter", protect, addCounterOffer);

module.exports = router;
