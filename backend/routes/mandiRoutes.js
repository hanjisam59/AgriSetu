'use strict';

const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  getMandiStatus,
  getMandiCommodities,
  getMandiMarkets,
  getMandiDistricts,
  getMandiHistory,
  getMandiSummary,
  getMandiComparison,
  getMandiMarketForecast,
  getMandiRecommendation,
} = require('../controllers/mandiController');

// Public — no auth required for dataset meta & health
router.get('/status', getMandiStatus);

// Authenticated mandi data endpoints
router.get('/commodities',     protect, getMandiCommodities);
router.get('/markets',         protect, getMandiMarkets);      // ?commodity=Onion&district=Pune
router.get('/districts',       protect, getMandiDistricts);    // ?commodity=Onion
router.get('/history',         protect, getMandiHistory);      // ?commodity=Onion&market=Pune&district=Pune&from=YYYY-MM-DD&to=YYYY-MM-DD
router.get('/summary',         protect, getMandiSummary);      // ?commodity=Onion&market=Pune&district=Pune
router.get('/comparison',      protect, getMandiComparison);   // ?commodity=Onion&district=Pune&limit=10
router.get('/forecast',        protect, getMandiMarketForecast); // ?commodity=Onion&market=Pune&district=Pune&days=7
router.get('/recommendation',  protect, getMandiRecommendation); // ?commodity=Onion&quantity=50&unit=quintals&farmerDistrict=Solapur

module.exports = router;
