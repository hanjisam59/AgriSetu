'use strict';

const mongoose = require('mongoose');

const costCalculationSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'Cultivation Cost Calculation',
    },
    crop: {
      type: String,
      required: [true, 'Crop is required'],
      trim: true,
    },
    area: {
      type: Number,
      required: [true, 'Cultivated area is required'],
      min: [0.01, 'Area must be greater than zero'],
    },
    areaUnit: {
      type: String,
      enum: ['acres', 'hectares', 'guntha', 'bigha'],
      default: 'acres',
    },
    harvestQuantity: {
      type: Number,
      required: [true, 'Expected harvest quantity is required'],
      min: [0.01, 'Quantity must be greater than zero'],
    },
    saleableQuantity: {
      type: Number,
      required: [true, 'Expected saleable quantity is required'],
      min: [0.01, 'Saleable quantity must be greater than zero'],
    },
    quantityUnit: {
      type: String,
      enum: ['quintals', 'tonnes', 'kg'],
      default: 'quintals',
    },
    expectedSellingPrice: {
      type: Number,
      required: [true, 'Expected selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    costMode: {
      type: String,
      enum: ['itemized', 'manual'],
      default: 'itemized',
    },
    // Itemized expense breakdown
    expenses: {
      seeds: { type: Number, default: 0, min: 0 },
      fertilizerManure: { type: Number, default: 0, min: 0 },
      pesticidesProtection: { type: Number, default: 0, min: 0 },
      labour: { type: Number, default: 0, min: 0 },
      machineryFuel: { type: Number, default: 0, min: 0 },
      irrigationElectricity: { type: Number, default: 0, min: 0 },
      packagingLoading: { type: Number, default: 0, min: 0 },
      transportation: { type: Number, default: 0, min: 0 },
      storageMarketFees: { type: Number, default: 0, min: 0 },
      otherExpenses: { type: Number, default: 0, min: 0 },
    },
    manualTotalCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    transportDetails: {
      distanceKm: { type: Number, default: 0, min: 0 },
      ratePerKm: { type: Number, default: 0, min: 0 },
      totalQuote: { type: Number, default: 0, min: 0 },
      vehicleType: { type: String, trim: true, default: '' },
    },
    // Calculated financial metrics
    metrics: {
      totalCost: { type: Number, required: true },
      saleableQuantityInQuintals: { type: Number, required: true },
      grossRevenue: { type: Number, required: true },
      netProfit: { type: Number, required: true },
      costPerQuintal: { type: Number, required: true },
      breakEvenPricePerQuintal: { type: Number, required: true },
      profitPerQuintal: { type: Number, required: true },
      profitMarginPercent: { type: Number, default: 0 },
    },
    // Price Scenarios
    scenarios: {
      low: {
        pricePerQuintal: { type: Number, default: 0 },
        grossRevenue: { type: Number, default: 0 },
        netProfit: { type: Number, default: 0 },
      },
      expected: {
        pricePerQuintal: { type: Number, default: 0 },
        grossRevenue: { type: Number, default: 0 },
        netProfit: { type: Number, default: 0 },
      },
      high: {
        pricePerQuintal: { type: Number, default: 0 },
        grossRevenue: { type: Number, default: 0 },
        netProfit: { type: Number, default: 0 },
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

costCalculationSchema.index({ farmer: 1, createdAt: -1 });

module.exports = mongoose.model('CostCalculation', costCalculationSchema);
