'use strict';

/**
 * mandiController.js
 * ------------------
 * Serves historical mandi price data from the Maharashtra mandi CSV dataset.
 *
 * Fast in-memory indexing on startup:
 *  - Commodity (lower-case key) -> records sorted by date ascending
 *  - District -> Set<Commodity>
 *  - Market -> Set<Commodity>
 *
 * Robust path resolution finds the dataset in backend/data, project root,
 * user home, or custom MANDI_CSV_PATH env variable.
 *
 * Provides historical pricing, market comparisons, transport & net realization
 * recommendations, and defensible historical-baseline forecasting without
 * requiring Python or ML services to be running.
 */

const fs = require('fs');
const readline = require('readline');
const path = require('path');
const https = require('https');
const http = require('http');

// ─── Configuration ──────────────────────────────────────────────────────────

function resolveCsvPath() {
  const candidates = [
    process.env.MANDI_CSV_PATH,
    path.resolve(__dirname, '../data/maharashtra_mandi_prices.csv'),
    path.resolve(__dirname, '../../backend/data/maharashtra_mandi_prices.csv'),
    path.resolve(process.cwd(), 'backend/data/maharashtra_mandi_prices.csv'),
    path.resolve(process.cwd(), 'data/maharashtra_mandi_prices.csv'),
    path.join(require('os').homedir(), 'AgriSetu_Maharashtra', 'maharashtra_mandi_prices.csv'),
    'C:\\Users\\LENOVO\\AgriSetu_Maharashtra\\maharashtra_mandi_prices.csv',
  ];

  for (const p of candidates) {
    if (p) {
      const resolved = path.isAbsolute(p) ? p : path.resolve(process.cwd(), p);
      if (fs.existsSync(resolved)) return resolved;
    }
  }

  // Fallback default
  return path.resolve(__dirname, '../data/maharashtra_mandi_prices.csv');
}

const CSV_PATH = resolveCsvPath();
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

// ─── In-memory index ─────────────────────────────────────────────────────────

const commodityIndex      = new Map(); // commodity (lower) → Record[]
const displayCommodityMap = new Map(); // commodity (lower) → Display Name
const districtIndex       = new Map(); // district (lower)  → Set<commodity>
const marketIndex         = new Map(); // market (lower)    → Set<commodity>
let allCommodities        = [];
let allDistricts          = [];
let allMarkets            = [];
let indexReady            = false;
let indexError            = null;
let latestDate            = '';
let earliestDate          = '';

// ─── Date Parsing ────────────────────────────────────────────────────────────

function parseDate(raw) {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const parts = trimmed.split(/[-/]/);
  if (parts.length === 3) {
    if (parts[2].length === 4) {
      // DD-MM-YYYY or DD/MM/YYYY
      const [d, m, y] = parts;
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    } else if (parts[0].length === 4) {
      // YYYY-MM-DD
      const [y, m, d] = parts;
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
  }
  return '';
}

function loadCSV() {
  if (!fs.existsSync(CSV_PATH)) {
    indexError = `Mandi CSV not found at ${CSV_PATH}. Set MANDI_CSV_PATH env variable or place dataset in backend/data.`;
    console.error('[mandiController]', indexError);
    return;
  }

  console.log(`[mandiController] Loading mandi dataset from: ${CSV_PATH}`);
  const startTime = Date.now();

  const rl = readline.createInterface({
    input: fs.createReadStream(CSV_PATH, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  let headerParsed = false;
  let colMap = {};
  let rowCount = 0;

  commodityIndex.clear();
  displayCommodityMap.clear();
  districtIndex.clear();
  marketIndex.clear();

  rl.on('line', (line) => {
    if (!line.trim()) return;

    const cols = line.split(',');

    if (!headerParsed) {
      cols.forEach((h, i) => { colMap[h.trim()] = i; });
      headerParsed = true;
      return;
    }

    const dateRaw   = cols[colMap['Arrival_Date']]?.trim();
    const commodity = cols[colMap['Commodity']]?.trim();
    const district  = cols[colMap['District']]?.trim();
    const market    = cols[colMap['Market']]?.trim();
    const modalRaw  = cols[colMap['Modal_Price']]?.trim();
    const minRaw    = cols[colMap['Min_Price']]?.trim();
    const maxRaw    = cols[colMap['Max_Price']]?.trim();

    if (!commodity || !market || !district || !dateRaw) return;

    const date = parseDate(dateRaw);
    if (!date) return;

    const modal = parseFloat(modalRaw);
    const min   = parseFloat(minRaw);
    const max   = parseFloat(maxRaw);
    if (!isFinite(modal)) return;

    const record = {
      date,
      market,
      district,
      modal: Math.round(modal),
      min:   isFinite(min) ? Math.round(min) : Math.round(modal),
      max:   isFinite(max) ? Math.round(max) : Math.round(modal),
    };

    const key = commodity.toLowerCase();

    if (!commodityIndex.has(key)) {
      commodityIndex.set(key, []);
      displayCommodityMap.set(key, commodity);
    }
    commodityIndex.get(key).push(record);

    const dk = district.toLowerCase();
    if (!districtIndex.has(dk)) districtIndex.set(dk, new Set());
    districtIndex.get(dk).add(commodity);

    const mk = market.toLowerCase();
    if (!marketIndex.has(mk)) marketIndex.set(mk, new Set());
    marketIndex.get(mk).add(commodity);

    rowCount++;
  });

  rl.on('close', () => {
    let newest = '';
    let oldest = '9999';

    for (const [, records] of commodityIndex) {
      records.sort((a, b) => a.date.localeCompare(b.date));
      const last = records[records.length - 1]?.date;
      const first = records[0]?.date;
      if (last && last > newest) newest = last;
      if (first && first < oldest) oldest = first;
    }

    latestDate   = newest;
    earliestDate = oldest;

    allCommodities = Array.from(displayCommodityMap.values()).sort();
    allDistricts   = Array.from(districtIndex.keys()).map(d => {
      // Find original display casing
      for (const [, records] of commodityIndex) {
        const found = records.find(r => r.district.toLowerCase() === d);
        if (found) return found.district;
      }
      return d.charAt(0).toUpperCase() + d.slice(1);
    }).sort();

    allMarkets = Array.from(marketIndex.keys()).map(m => {
      for (const [, records] of commodityIndex) {
        const found = records.find(r => r.market.toLowerCase() === m);
        if (found) return found.market;
      }
      return m.charAt(0).toUpperCase() + m.slice(1);
    }).sort();

    indexReady = true;
    indexError = null;

    console.log(
      `[mandiController] Loaded ${rowCount.toLocaleString()} records, ` +
      `${commodityIndex.size} commodities, date range ${earliestDate} -> ${latestDate} ` +
      `in ${((Date.now() - startTime) / 1000).toFixed(2)}s`
    );
  });

  rl.on('error', (err) => {
    indexError = `Failed to read mandi CSV: ${err.message}`;
    console.error('[mandiController]', indexError);
  });
}

// Start loading immediately
loadCSV();

// ─── Helpers ─────────────────────────────────────────────────────────────────

function serviceUnavailable(res) {
  return res.status(503).json({
    success: false,
    message: indexError || 'Mandi dataset is loading. Please try again in a few seconds.',
  });
}

const districtAliases = {
  solapur: ['solapur', 'sholapur'],
  sholapur: ['solapur', 'sholapur'],
  aurangabad: ['aurangabad', 'chhatrapati sambhajinagar'],
  'chhatrapati sambhajinagar': ['aurangabad', 'chhatrapati sambhajinagar'],
};

function districtMatches(recordDistrict, filterDistrict) {
  if (!filterDistrict || !filterDistrict.trim()) return true;
  const rd = (recordDistrict || '').toLowerCase().trim();
  const fd = filterDistrict.toLowerCase().trim();
  if (rd === fd) return true;
  if (rd.includes(fd) || fd.includes(rd)) return true;

  if (districtAliases[fd]) {
    return districtAliases[fd].some(alias => rd.includes(alias) || alias.includes(rd));
  }
  return false;
}

function lookupCommodity(name) {
  if (!name) return null;
  const key = name.trim().toLowerCase();
  if (commodityIndex.has(key)) return commodityIndex.get(key);

  // Exact word boundary or partial match
  for (const [k, records] of commodityIndex) {
    if (k === key || k.includes(key) || key.includes(k)) {
      return records;
    }
  }
  return null;
}

function filterRecords(records, { market, district, from, to } = {}) {
  let result = records;

  if (district && district.trim()) {
    result = result.filter(r => districtMatches(r.district, district));
  }
  if (market && market.trim()) {
    const m = market.trim().toLowerCase();
    result = result.filter(r => {
      const rm = (r.market || '').toLowerCase();
      return rm === m || rm.includes(m) || m.includes(rm);
    });
  }
  if (from) result = result.filter(r => r.date >= from);
  if (to)   result = result.filter(r => r.date <= to);

  return result;
}

function addDays(isoDate, n) {
  const d = new Date(isoDate + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Estimated road distance (in km) between major Maharashtra district centers
const DISTRICT_DISTANCES = {
  'pune-nashik': 210,
  'pune-solapur': 250,
  'pune-ahmednagar': 120,
  'pune-mumbai': 150,
  'pune-kolhapur': 235,
  'pune-satara': 110,
  'pune-sangli': 230,
  'pune-nagpur': 710,
  'pune-latur': 330,
  'pune-jalgaon': 380,
  'nashik-lasalgaon': 60,
  'nashik-pimpalgaon': 35,
  'nashik-mumbai': 165,
  'nashik-ahmednagar': 160,
  'nashik-pune': 210,
  'solapur-sangola': 80,
  'solapur-pandharpur': 75,
  'solapur-pune': 250,
  'solapur-latur': 125,
  'solapur-kolhapur': 230,
  'solapur-sangli': 185,
  'latur-akola': 290,
  'latur-amravati': 330,
  'latur-nanded': 130,
  'nagpur-wardha': 75,
  'nagpur-yavatmal': 150,
  'nagpur-amravati': 155,
  'jalgaon-raver': 75,
  'jalgaon-chopda': 60,
};

function estimateDistanceKm(fromDistrict, toDistrict, marketName) {
  if (!fromDistrict || !toDistrict) return 40; // Default local estimate
  const f = fromDistrict.trim().toLowerCase();
  const t = toDistrict.trim().toLowerCase();

  if (f === t) {
    // Within same district
    return 25;
  }

  const k1 = `${f}-${t}`;
  const k2 = `${t}-${f}`;
  if (DISTRICT_DISTANCES[k1]) return DISTRICT_DISTANCES[k1];
  if (DISTRICT_DISTANCES[k2]) return DISTRICT_DISTANCES[k2];

  // Rough distance based on region
  return 140;
}

// ─── Route Handlers ──────────────────────────────────────────────────────────

/**
 * GET /api/mandi/status
 */
const getMandiStatus = (req, res) => {
  res.json({
    success: true,
    ready: indexReady,
    error: indexError || null,
    latestDate,
    earliestDate,
    recordCount: indexReady ? Array.from(commodityIndex.values()).reduce((sum, arr) => sum + arr.length, 0) : 0,
    commodityCount: commodityIndex.size,
    dataSource: 'Maharashtra Mandi Prices (Govt. of India / Agmarknet)',
    csvPath: CSV_PATH,
  });
};

/**
 * GET /api/mandi/commodities
 * Returns real commodity names from the dataset.
 */
const getMandiCommodities = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  res.json({
    success: true,
    data: allCommodities,
    count: allCommodities.length,
    latestDate,
    earliestDate,
  });
};

/**
 * GET /api/mandi/markets?commodity=Onion&district=Pune
 */
const getMandiMarkets = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  const { commodity, district } = req.query;
  const records = lookupCommodity(commodity);

  if (!records) {
    return res.json({
      success: true,
      data: [],
      availableDistricts: [],
      message: `No records found for commodity: ${commodity || 'unknown'}`,
    });
  }

  const allAvailableDistricts = Array.from(new Set(records.map(r => r.district))).sort();

  let filtered = records;
  if (district && district.trim()) {
    filtered = filtered.filter(r => districtMatches(r.district, district));
  }

  const markets = Array.from(new Set(filtered.map(r => r.market))).sort();

  res.json({
    success: true,
    data: markets,
    availableDistricts: allAvailableDistricts,
    selectedDistrictHasData: markets.length > 0,
    suggestedMarkets: markets.length === 0 ? Array.from(new Set(records.map(r => r.market))).slice(0, 5) : [],
  });
};

/**
 * GET /api/mandi/districts?commodity=Onion
 */
const getMandiDistricts = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  const { commodity } = req.query;
  const records = lookupCommodity(commodity);
  if (!records) {
    return res.json({ success: true, data: [] });
  }

  const districts = Array.from(new Set(records.map(r => r.district))).sort();
  res.json({ success: true, data: districts });
};

/**
 * GET /api/mandi/history
 */
const getMandiHistory = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  const { commodity, market, district, from, to } = req.query;
  const limit = Math.min(parseInt(req.query.limit, 10) || 365, 1000);

  if (!commodity) {
    return res.status(400).json({ success: false, message: 'commodity is required' });
  }

  const records = lookupCommodity(commodity);
  if (!records || records.length === 0) {
    return res.json({
      success: true,
      data: [],
      message: `No historical data found for commodity: ${commodity}`,
      latestDate,
    });
  }

  let filtered = filterRecords(records, { market, district, from, to });

  // If specific market filter yielded 0, provide broader district context notice
  let fallbackNote = null;
  if (filtered.length === 0 && market && records.length > 0) {
    fallbackNote = `No direct records for ${commodity} in ${market}. Showing broader market observations for ${commodity}.`;
    filtered = filterRecords(records, { district, from, to });
    if (filtered.length === 0) {
      filtered = filterRecords(records, { from, to });
    }
  }

  if (filtered.length > limit) {
    filtered = filtered.slice(filtered.length - limit);
  }

  const data = filtered.map(r => ({
    date:     r.date,
    modal:    r.modal,
    min:      r.min,
    max:      r.max,
    market:   r.market,
    district: r.district,
  }));

  res.json({
    success: true,
    data,
    count: data.length,
    latestDate,
    fallbackNote,
    dataSource: 'Maharashtra Mandi Prices (Agmarknet)',
  });
};

/**
 * GET /api/mandi/summary
 */
const getMandiSummary = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  const { commodity, market, district } = req.query;
  if (!commodity) {
    return res.status(400).json({ success: false, message: 'commodity is required' });
  }

  const records = lookupCommodity(commodity);
  if (!records || records.length === 0) {
    return res.json({ success: true, data: null, message: 'No data for this commodity' });
  }

  let filtered = filterRecords(records, { market, district });
  let isBroaderFallback = false;

  if (filtered.length === 0) {
    // Fall back to commodity-wide records
    filtered = records;
    isBroaderFallback = true;
  }

  const latest = filtered[filtered.length - 1];

  // 30-day trend: compare to 30 days prior
  const cutoff30 = new Date(latest.date);
  cutoff30.setDate(cutoff30.getDate() - 30);
  const iso30 = cutoff30.toISOString().slice(0, 10);
  const older30 = filtered.filter(r => r.date <= iso30);
  const price30DaysAgo = older30.length > 0 ? older30[older30.length - 1].modal : null;
  const trendPct = price30DaysAgo
    ? parseFloat((((latest.modal - price30DaysAgo) / price30DaysAgo) * 100).toFixed(1))
    : null;

  res.json({
    success: true,
    data: {
      latestDate:   latest.date,
      modal:        latest.modal,
      min:          latest.min,
      max:          latest.max,
      market:       latest.market,
      district:     latest.district,
      trendPct,
      price30DaysAgo,
      isBroaderFallback,
      fallbackMessage: isBroaderFallback ? `No records in selected market. Showing latest Maharashtra observation for ${commodity}.` : null,
    },
    latestDate,
    dataSource: 'Maharashtra Mandi Prices (Agmarknet)',
  });
};

/**
 * GET /api/mandi/comparison?commodity=Onion&district=Pune&limit=15
 */
const getMandiComparison = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  const { commodity, district } = req.query;
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);

  if (!commodity) {
    return res.status(400).json({ success: false, message: 'commodity is required' });
  }

  const records = lookupCommodity(commodity);
  if (!records || records.length === 0) {
    return res.json({ success: true, data: [], message: 'No data for this commodity' });
  }

  let filtered = filterRecords(records, { district });
  if (filtered.length === 0) {
    // If district filter has no records, show broader markets for comparison
    filtered = records;
  }

  // Get the most recent record per market
  const byMarket = new Map();
  for (const r of filtered) {
    const existing = byMarket.get(r.market);
    if (!existing || r.date > existing.date) {
      byMarket.set(r.market, r);
    }
  }

  const comparison = Array.from(byMarket.values())
    .sort((a, b) => b.modal - a.modal)
    .slice(0, limit)
    .map(r => ({
      market:       r.market,
      district:     r.district,
      state:        r.state || 'Maharashtra',
      commodity:    r.commodity,
      variety:      r.variety,
      modal:        r.modal,
      min:          r.min,
      max:          r.max,
      modalPrice:   r.modal,
      minPrice:     r.min,
      maxPrice:     r.max,
      date:         r.date,
    }));

  res.json({
    success: true,
    data: comparison,
    count: comparison.length,
    latestDate,
    dataSource: 'Maharashtra Mandi Prices (Agmarknet)',
  });
};

/**
 * GET /api/mandi/forecast
 * Defensible historical-baseline price estimation (7, 14, 30 days)
 * without requiring Python or ML services.
 */
const getMandiMarketForecast = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  const { commodity, market, district } = req.query;
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 7), 30);

  if (!commodity) {
    return res.status(400).json({ success: false, message: 'commodity is required' });
  }

  const records = lookupCommodity(commodity);
  if (!records || records.length === 0) {
    return res.json({
      success: true,
      forecast: null,
      method: 'none',
      message: `No historical data for ${commodity}. Cannot generate baseline estimate.`,
    });
  }

  let marketSpecific = filterRecords(records, { market, district });
  let usedBroaderEstimate = false;
  let historySlice = marketSpecific;

  if (marketSpecific.length < 5) {
    usedBroaderEstimate = true;
    historySlice = filterRecords(records, { district });
    if (historySlice.length < 5) {
      historySlice = records;
    }
  }

  if (historySlice.length === 0) {
    return res.json({
      success: true,
      forecast: null,
      method: 'none',
      message: `Insufficient historical observations for ${commodity}.`,
    });
  }

  // Sort by date
  historySlice.sort((a, b) => a.date.localeCompare(b.date));
  const recentRecords = historySlice.slice(Math.max(0, historySlice.length - 30));
  const lastRecord = recentRecords[recentRecords.length - 1];
  const lastPrice = lastRecord.modal;
  const lastObservedDate = lastRecord.date;

  // Calculate recent median and short-term drift
  const prices = recentRecords.map(r => r.modal);
  const sortedPrices = [...prices].sort((a, b) => a - b);
  const medianPrice = sortedPrices[Math.floor(sortedPrices.length / 2)];

  // 7-day momentum
  const recent7 = prices.slice(Math.max(0, prices.length - 7));
  const avgRecent7 = recent7.reduce((s, p) => s + p, 0) / recent7.length;
  const momentum = (avgRecent7 - medianPrice) / medianPrice; // percentage drift
  // Cap drift to +/- 3% max to stay conservative
  const cappedDrift = Math.max(-0.03, Math.min(0.03, momentum));

  // Volatility estimate (std dev / mean)
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance = prices.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / prices.length;
  const stdDev = Math.sqrt(variance);
  const volatilityPct = parseFloat(((stdDev / mean) * 100).toFixed(1));

  // Generate projections
  const forecast = [];
  for (let i = 1; i <= days; i++) {
    const fDate = addDays(lastObservedDate, i);
    // Smooth mean-reverting trend towards median with small volatility band
    const weight = Math.min(i / days, 0.4);
    const projected = Math.round(lastPrice * (1 + cappedDrift * (i / days) * 0.5) * (1 - weight) + medianPrice * weight);
    const band = Math.round(projected * (volatilityPct / 100) * 0.7);

    forecast.push({
      date: fDate,
      price: projected,
      min_estimate: Math.max(100, projected - band),
      max_estimate: projected + band,
    });
  }

  res.json({
    success: true,
    commodity: commodity.trim(),
    market: market || lastRecord.market,
    district: district || lastRecord.district,
    days,
    reference_date: lastObservedDate,
    last_observed_date: lastObservedDate,
    last_observed_price: lastPrice,
    method: 'historical_rolling_baseline',
    method_description: 'Defensible historical-baseline projection based on recent 14-day median, short-term momentum, and observed historical volatility.',
    disclaimer: 'HISTORICAL BASELINE ESTIMATE — This is a rule-based projection derived from past Agmarknet records, not an ML prediction. Market prices fluctuate with daily arrivals, rainfall, and trade conditions.',
    used_broader_market_estimate: usedBroaderEstimate,
    broader_estimate_note: usedBroaderEstimate
      ? `Selected market had fewer than 5 historical observations; estimate is grounded on broader regional observations.`
      : null,
    historical_context: {
      observations_used: recentRecords.length,
      median_price: medianPrice,
      observed_volatility_pct: volatilityPct,
    },
    forecast,
  });
};

/**
 * GET /api/mandi/recommendation
 * Transportation cost and best-market recommendation.
 * Compares candidate markets based on farmer's location, distance, transport rates,
 * expected gross revenue, and calculated net realization.
 */
const getMandiRecommendation = (req, res) => {
  if (!indexReady) return serviceUnavailable(res);

  const {
    commodity,
    quantity,
    unit = 'quintals',
    farmerDistrict = 'Pune',
    ratePerKm,
    customTransportQuote,
  } = req.query;

  if (!commodity) {
    return res.status(400).json({ success: false, message: 'commodity is required' });
  }

  const rawQty = parseFloat(quantity) || 10;
  // Convert quantity to quintals for standard ₹/quintal pricing
  const u = (unit || '').toLowerCase().trim();
  const quantityQuintals = u === 'tonnes' ? rawQty * 10 : u === 'kg' ? rawQty / 100 : rawQty;

  const records = lookupCommodity(commodity);
  if (!records || records.length === 0) {
    return res.json({
      success: true,
      recommendation: null,
      candidateMarkets: [],
      message: `No market records found for ${commodity}.`,
    });
  }

  // Get latest observation for each unique market
  const latestByMarket = new Map();
  for (const r of records) {
    const existing = latestByMarket.get(r.market);
    if (!existing || r.date > existing.date) {
      latestByMarket.set(r.market, r);
    }
  }

  const defaultPerKmRate = parseFloat(ratePerKm) || 35; // ₹35/km standard small-truck/tempo rate
  const candidates = [];

  for (const [marketName, record] of latestByMarket) {
    const distanceKm = estimateDistanceKm(farmerDistrict, record.district, marketName);
    const transportCost = parseFloat(customTransportQuote) > 0
      ? parseFloat(customTransportQuote)
      : Math.round(distanceKm * defaultPerKmRate);

    // Mandi fee / cess approx 1.5%, loading/unloading approx ₹25/quintal
    const marketFee = Math.round(record.modal * quantityQuintals * 0.015);
    const loadingHandling = Math.round(25 * quantityQuintals);
    const otherSellingCosts = marketFee + loadingHandling;

    const grossRevenue = Math.round(record.modal * quantityQuintals);
    const netRealization = grossRevenue - transportCost - otherSellingCosts;

    candidates.push({
      market:           record.market,
      district:         record.district,
      latestDate:       record.date,
      modalPrice:       record.modal,
      minPrice:         record.min,
      maxPrice:         record.max,
      distanceKm,
      isConfiguredDistance: false,
      ratePerKmUsed:    defaultPerKmRate,
      grossRevenue,
      estimatedTransportCost: transportCost,
      otherSellingCosts,
      estimatedNetRealization: netRealization,
      netRealizationPerQuintal: Math.round(netRealization / Math.max(1, quantityQuintals)),
    });
  }

  // Sort by net realization descending
  candidates.sort((a, b) => b.estimatedNetRealization - a.estimatedNetRealization);

  const bestMarket = candidates[0] || null;
  const highestPriceMarket = [...candidates].sort((a, b) => b.modalPrice - a.modalPrice)[0] || null;

  // Add diffFromBest to all candidates
  const enrichedCandidates = candidates.map(c => ({
    ...c,
    differenceFromBest: bestMarket ? c.estimatedNetRealization - bestMarket.estimatedNetRealization : 0,
    isRecommended: bestMarket ? c.market === bestMarket.market : false,
  }));

  let rationale = '';
  if (bestMarket && highestPriceMarket && bestMarket.market !== highestPriceMarket.market) {
    rationale = `${bestMarket.market} is recommended over ${highestPriceMarket.market} (which has a higher modal price of ₹${highestPriceMarket.modalPrice}/q vs ₹${bestMarket.modalPrice}/q) because lower estimated transport and selling costs yield ₹${(bestMarket.estimatedNetRealization - highestPriceMarket.estimatedNetRealization).toLocaleString('en-IN')} higher net realization.`;
  } else if (bestMarket) {
    rationale = `${bestMarket.market} offers the highest calculated net realization (₹${bestMarket.estimatedNetRealization.toLocaleString('en-IN')}) after accounting for estimated transport (₹${bestMarket.estimatedTransportCost.toLocaleString('en-IN')}) and selling expenses.`;
  }

  res.json({
    success: true,
    commodity,
    quantity: rawQty,
    unit,
    quantityQuintals,
    farmerDistrict,
    ratePerKmUsed: defaultPerKmRate,
    recommendedMarket: bestMarket,
    highestPriceMarket,
    rationale,
    uncertaintyWarning: 'Transport costs are based on configurable per-km estimates. Check with local logistics providers for actual freight rates.',
    candidateMarkets: enrichedCandidates.slice(0, 15),
  });
};

module.exports = {
  getMandiStatus,
  getMandiCommodities,
  getMandiMarkets,
  getMandiDistricts,
  getMandiHistory,
  getMandiSummary,
  getMandiComparison,
  getMandiMarketForecast,
  getMandiRecommendation,
};
