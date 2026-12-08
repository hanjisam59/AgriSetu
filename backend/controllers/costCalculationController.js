'use strict';

const CostCalculation = require('../models/CostCalculation');

// Helper: Convert any quantity to quintals for standard ₹/quintal pricing
function toQuintals(qty, unit) {
  const q = Number(qty) || 0;
  const u = (unit || 'quintals').toLowerCase().trim();
  if (u === 'tonnes' || u === 'tonne') return q * 10;
  if (u === 'kg' || u === 'kilograms') return q / 100;
  return q; // default quintals
}

// Compute all formulas consistently
function computeMetrics(data) {
  const harvestQty = Math.max(0.001, Number(data.harvestQuantity) || 0);
  const saleableQty = Math.max(0.001, Number(data.saleableQuantity) || harvestQty);
  const saleableQuintals = toQuintals(saleableQty, data.quantityUnit);
  const expectedPrice = Math.max(0, Number(data.expectedSellingPrice) || 0);

  const costMode = data.costMode === 'manual' ? 'manual' : 'itemized';
  let totalCost = 0;

  const expenses = {
    seeds: Math.max(0, Number(data.expenses?.seeds) || 0),
    fertilizerManure: Math.max(0, Number(data.expenses?.fertilizerManure) || 0),
    pesticidesProtection: Math.max(0, Number(data.expenses?.pesticidesProtection) || 0),
    labour: Math.max(0, Number(data.expenses?.labour) || 0),
    machineryFuel: Math.max(0, Number(data.expenses?.machineryFuel) || 0),
    irrigationElectricity: Math.max(0, Number(data.expenses?.irrigationElectricity) || 0),
    packagingLoading: Math.max(0, Number(data.expenses?.packagingLoading) || 0),
    transportation: Math.max(0, Number(data.expenses?.transportation) || 0),
    storageMarketFees: Math.max(0, Number(data.expenses?.storageMarketFees) || 0),
    otherExpenses: Math.max(0, Number(data.expenses?.otherExpenses) || 0),
  };

  // If transport details with quote or distance are supplied and transportation is 0,
  // auto-calculate transportation
  if (data.transportDetails && expenses.transportation === 0) {
    if (Number(data.transportDetails.totalQuote) > 0) {
      expenses.transportation = Number(data.transportDetails.totalQuote);
    } else if (Number(data.transportDetails.distanceKm) > 0 && Number(data.transportDetails.ratePerKm) > 0) {
      expenses.transportation = Math.round(Number(data.transportDetails.distanceKm) * Number(data.transportDetails.ratePerKm));
    }
  }

  if (costMode === 'manual') {
    totalCost = Math.max(0, Number(data.manualTotalCost) || 0);
  } else {
    totalCost = Object.values(expenses).reduce((sum, val) => sum + val, 0);
  }

  const grossRevenue = Math.round(saleableQuintals * expectedPrice);
  const netProfit = Math.round(grossRevenue - totalCost);
  const costPerQuintal = saleableQuintals > 0 ? Math.round(totalCost / saleableQuintals) : 0;
  const breakEvenPricePerQuintal = costPerQuintal;
  const profitPerQuintal = saleableQuintals > 0 ? Math.round(netProfit / saleableQuintals) : 0;
  const profitMarginPercent = grossRevenue > 0 ? parseFloat(((netProfit / grossRevenue) * 100).toFixed(1)) : 0;

  // Scenarios:
  // Low price: 85% of expected or custom
  const lowPrice = Math.round(data.scenarios?.low?.pricePerQuintal || expectedPrice * 0.85);
  const lowRevenue = Math.round(saleableQuintals * lowPrice);
  const lowProfit = Math.round(lowRevenue - totalCost);

  // Expected price
  const expRevenue = grossRevenue;
  const expProfit = netProfit;

  // High price: 115% of expected or custom
  const highPrice = Math.round(data.scenarios?.high?.pricePerQuintal || expectedPrice * 1.15);
  const highRevenue = Math.round(saleableQuintals * highPrice);
  const highProfit = Math.round(highRevenue - totalCost);

  return {
    expenses,
    manualTotalCost: costMode === 'manual' ? totalCost : 0,
    metrics: {
      totalCost,
      saleableQuantityInQuintals: parseFloat(saleableQuintals.toFixed(2)),
      grossRevenue,
      netProfit,
      costPerQuintal,
      breakEvenPricePerQuintal,
      profitPerQuintal,
      profitMarginPercent,
    },
    scenarios: {
      low: { pricePerQuintal: lowPrice, grossRevenue: lowRevenue, netProfit: lowProfit },
      expected: { pricePerQuintal: expectedPrice, grossRevenue: expRevenue, netProfit: expProfit },
      high: { pricePerQuintal: highPrice, grossRevenue: highRevenue, netProfit: highProfit },
    },
  };
}

/**
 * POST /api/cost-calculations
 * Create and persist a new calculation
 */
exports.createCostCalculation = async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can save cultivation cost calculations' });
    }

    const { crop, area, harvestQuantity, expectedSellingPrice } = req.body;
    if (!crop || !area || !harvestQuantity || expectedSellingPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Crop, cultivated area, harvest quantity, and expected selling price are required.',
      });
    }

    if (Number(harvestQuantity) <= 0 || Number(area) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Area and harvest quantity must be greater than zero.',
      });
    }

    const computed = computeMetrics(req.body);

    const calculation = await CostCalculation.create({
      farmer: req.user.id,
      title: req.body.title || `${crop} Cultivation Cost`,
      crop: crop.trim(),
      area: Number(area),
      areaUnit: req.body.areaUnit || 'acres',
      harvestQuantity: Number(harvestQuantity),
      saleableQuantity: Number(req.body.saleableQuantity) || Number(harvestQuantity),
      quantityUnit: req.body.quantityUnit || 'quintals',
      expectedSellingPrice: Number(expectedSellingPrice),
      costMode: req.body.costMode || 'itemized',
      expenses: computed.expenses,
      manualTotalCost: computed.manualTotalCost,
      transportDetails: req.body.transportDetails || {},
      metrics: computed.metrics,
      scenarios: computed.scenarios,
      notes: req.body.notes || '',
    });

    res.status(201).json({ success: true, data: calculation });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/cost-calculations
 * List all saved calculations for authenticated farmer
 */
exports.getCostCalculations = async (req, res) => {
  try {
    if (req.user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can view their cost calculations' });
    }

    const calculations = await CostCalculation.find({ farmer: req.user.id }).sort('-createdAt');
    res.json({ success: true, count: calculations.length, data: calculations });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/cost-calculations/:id
 */
exports.getCostCalculationById = async (req, res) => {
  try {
    const calc = await CostCalculation.findById(req.params.id);
    if (!calc) {
      return res.status(404).json({ success: false, message: 'Cost calculation not found' });
    }

    if (calc.farmer.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to view this calculation' });
    }

    res.json({ success: true, data: calc });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/cost-calculations/:id
 */
exports.updateCostCalculation = async (req, res) => {
  try {
    const calc = await CostCalculation.findById(req.params.id);
    if (!calc) {
      return res.status(404).json({ success: false, message: 'Cost calculation not found' });
    }

    if (calc.farmer.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this calculation' });
    }

    const mergedData = { ...calc.toObject(), ...req.body };
    const computed = computeMetrics(mergedData);

    const updated = await CostCalculation.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        expenses: computed.expenses,
        manualTotalCost: computed.manualTotalCost,
        metrics: computed.metrics,
        scenarios: computed.scenarios,
      },
      { new: true, runValidators: true }
    );

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/cost-calculations/:id
 */
exports.deleteCostCalculation = async (req, res) => {
  try {
    const calc = await CostCalculation.findById(req.params.id);
    if (!calc) {
      return res.status(404).json({ success: false, message: 'Cost calculation not found' });
    }

    if (calc.farmer.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this calculation' });
    }

    await CostCalculation.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Calculation deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
