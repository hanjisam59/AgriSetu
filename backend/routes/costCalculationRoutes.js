'use strict';

const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  createCostCalculation,
  getCostCalculations,
  getCostCalculationById,
  updateCostCalculation,
  deleteCostCalculation,
} = require('../controllers/costCalculationController');

router.use(protect);

router.route('/')
  .post(createCostCalculation)
  .get(getCostCalculations);

router.route('/:id')
  .get(getCostCalculationById)
  .put(updateCostCalculation)
  .delete(deleteCostCalculation);

module.exports = router;
