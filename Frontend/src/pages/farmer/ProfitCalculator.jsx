import { useState, useEffect, useCallback } from 'react';
import {
  Calculator, DollarSign, TrendingUp, TrendingDown, Truck, Save,
  RotateCcw, Trash2, Edit3, CheckCircle2, AlertCircle, Info, Sparkles,
  MapPin, ChevronRight, Layers, ArrowRight,
} from 'lucide-react';
import KpiCard from '../../components/common/KpiCard';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../context/AppContext';

const API_BASE = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token') || '';
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

export default function ProfitCalculator() {
  const { user, showToast } = useApp();

  // Mode: itemized vs manual
  const [costMode, setCostMode] = useState('itemized'); // 'itemized' | 'manual'

  // Form inputs
  const [title, setTitle] = useState('');
  const [crop, setCrop] = useState('Onion');
  const [area, setArea] = useState('2');
  const [areaUnit, setAreaUnit] = useState('acres');
  const [harvestQuantity, setHarvestQuantity] = useState('50');
  const [saleableQuantity, setSaleableQuantity] = useState('48');
  const [quantityUnit, setQuantityUnit] = useState('quintals');
  const [expectedSellingPrice, setExpectedSellingPrice] = useState('2400');

  // Itemized expenses
  const [expenses, setExpenses] = useState({
    seeds: 6000,
    fertilizerManure: 8500,
    pesticidesProtection: 4500,
    labour: 12000,
    machineryFuel: 5000,
    irrigationElectricity: 3500,
    packagingLoading: 2500,
    transportation: 4000,
    storageMarketFees: 2000,
    otherExpenses: 1500,
  });

  // Manual total cost
  const [manualTotalCost, setManualTotalCost] = useState('49500');

  // Transport configuration
  const [transportMode, setTransportMode] = useState('perKm'); // 'perKm' | 'quote'
  const [distanceKm, setDistanceKm] = useState('65');
  const [ratePerKm, setRatePerKm] = useState('35');
  const [transportQuote, setTransportQuote] = useState('3500');

  // Market comparison / recommendation state
  const [recommendations, setRecommendations] = useState(null);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [recError, setRecError] = useState('');

  // Commodity list from dataset
  const [availableCrops, setAvailableCrops] = useState([]);

  // Saved calculations
  const [savedCalculations, setSavedCalculations] = useState([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [activeSavedId, setActiveSavedId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Load available commodities from dataset on mount
  useEffect(() => {
    apiFetch('/mandi/commodities')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setAvailableCrops(res.data);
          if (!crop) setCrop(res.data[0]);
        }
      })
      .catch(() => {
        // Fallback common list
        setAvailableCrops(['Onion', 'Tomato', 'Potato', 'Wheat', 'Soybean', 'Cotton', 'Gram', 'Pomegranate', 'Banana', 'Grapes']);
      });
  }, []);

  // Load saved calculations for authenticated farmer
  const loadSaved = useCallback(async () => {
    if (user?.role !== 'farmer') return;
    setIsLoadingSaved(true);
    try {
      const res = await apiFetch('/cost-calculations');
      if (res.success) {
        setSavedCalculations(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load calculations:', err);
    } finally {
      setIsLoadingSaved(false);
    }
  }, [user]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  // Handle transport auto-calculation into expenses
  useEffect(() => {
    if (costMode === 'itemized') {
      let tCost = 0;
      if (transportMode === 'perKm') {
        tCost = Math.round((parseFloat(distanceKm) || 0) * (parseFloat(ratePerKm) || 0));
      } else {
        tCost = Math.round(parseFloat(transportQuote) || 0);
      }
      setExpenses((prev) => ({ ...prev, transportation: tCost }));
    }
  }, [costMode, transportMode, distanceKm, ratePerKm, transportQuote]);

  // Unit conversion helper
  const toQuintals = (qty, unit) => {
    const q = parseFloat(qty) || 0;
    if (unit === 'tonnes') return q * 10;
    if (unit === 'kg') return q / 100;
    return q;
  };

  // Live calculated financial values
  const saleableQtyNum = Math.max(0.001, parseFloat(saleableQuantity) || parseFloat(harvestQuantity) || 1);
  const saleableQuintals = toQuintals(saleableQtyNum, quantityUnit);
  const pricePerQ = parseFloat(expectedSellingPrice) || 0;

  const totalExpenses =
    costMode === 'manual'
      ? Math.max(0, parseFloat(manualTotalCost) || 0)
      : Object.values(expenses).reduce((acc, curr) => acc + (parseFloat(curr) || 0), 0);

  const grossRevenue = Math.round(saleableQuintals * pricePerQ);
  const netProfit = Math.round(grossRevenue - totalExpenses);
  const costPerQuintal = saleableQuintals > 0 ? Math.round(totalExpenses / saleableQuintals) : 0;
  const breakEvenPrice = costPerQuintal;
  const profitPerQuintal = saleableQuintals > 0 ? Math.round(netProfit / saleableQuintals) : 0;
  const profitMarginPercent = grossRevenue > 0 ? ((netProfit / grossRevenue) * 100).toFixed(1) : '0';

  // Scenarios
  const lowPrice = Math.round(pricePerQ * 0.85);
  const lowRevenue = Math.round(saleableQuintals * lowPrice);
  const lowProfit = Math.round(lowRevenue - totalExpenses);

  const highPrice = Math.round(pricePerQ * 1.15);
  const highRevenue = Math.round(saleableQuintals * highPrice);
  const highProfit = Math.round(highRevenue - totalExpenses);

  // Fetch best-market recommendations
  const fetchMarketRecommendations = useCallback(async () => {
    if (!crop) return;
    setIsLoadingRecs(true);
    setRecError('');
    try {
      const params = new URLSearchParams({
        commodity: crop,
        quantity: String(saleableQtyNum),
        unit: quantityUnit,
        farmerDistrict: user?.district || 'Solapur',
        ratePerKm: String(ratePerKm || 35),
      });
      if (transportMode === 'quote' && transportQuote) {
        params.set('customTransportQuote', String(transportQuote));
      }
      const res = await apiFetch(`/mandi/recommendation?${params.toString()}`);
      if (res.success) {
        setRecommendations(res);
      }
    } catch (err) {
      setRecError(err.message || 'Could not fetch market comparison');
    } finally {
      setIsLoadingRecs(false);
    }
  }, [crop, saleableQtyNum, quantityUnit, user?.district, ratePerKm, transportMode, transportQuote]);

  useEffect(() => {
    fetchMarketRecommendations();
  }, [fetchMarketRecommendations]);

  // Quick fetch latest mandi modal price for selected crop
  const fetchMandiPrice = async () => {
    try {
      const res = await apiFetch(`/mandi/summary?commodity=${encodeURIComponent(crop)}`);
      if (res.data?.modal) {
        setExpectedSellingPrice(String(res.data.modal));
        showToast(`Loaded latest Agmarknet price: ₹${res.data.modal}/q (${res.data.market || 'Maharashtra'})`, 'info');
      } else {
        showToast(`No latest mandi price found for ${crop}`, 'warning');
      }
    } catch (e) {
      showToast('Could not fetch latest mandi price', 'error');
    }
  };

  // Save calculation to MongoDB
  const handleSave = async () => {
    if (!crop || !area || !harvestQuantity || !expectedSellingPrice) {
      showToast('Please fill all required crop & harvest fields', 'error');
      return;
    }

    setIsSaving(true);
    const payload = {
      title: title.trim() || `${crop} (${area} ${areaUnit}) Calculation`,
      crop,
      area: parseFloat(area),
      areaUnit,
      harvestQuantity: parseFloat(harvestQuantity),
      saleableQuantity: parseFloat(saleableQuantity) || parseFloat(harvestQuantity),
      quantityUnit,
      expectedSellingPrice: parseFloat(expectedSellingPrice),
      costMode,
      expenses,
      manualTotalCost: parseFloat(manualTotalCost) || 0,
      transportDetails: {
        distanceKm: parseFloat(distanceKm) || 0,
        ratePerKm: parseFloat(ratePerKm) || 0,
        totalQuote: parseFloat(transportQuote) || 0,
      },
      scenarios: {
        low: { pricePerQuintal: lowPrice, grossRevenue: lowRevenue, netProfit: lowProfit },
        expected: { pricePerQuintal: pricePerQ, grossRevenue, netProfit },
        high: { pricePerQuintal: highPrice, grossRevenue: highRevenue, netProfit: highProfit },
      },
    };

    try {
      if (activeSavedId) {
        const res = await apiFetch(`/cost-calculations/${activeSavedId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        if (res.success) {
          showToast('Calculation updated successfully', 'success');
          loadSaved();
        }
      } else {
        const res = await apiFetch('/cost-calculations', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (res.success) {
          showToast('Calculation saved to your dashboard', 'success');
          setActiveSavedId(res.data._id);
          loadSaved();
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to save calculation', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Load an existing calculation into form
  const handleLoadSaved = (calc) => {
    setActiveSavedId(calc._id);
    setTitle(calc.title || '');
    setCrop(calc.crop || 'Onion');
    setArea(String(calc.area || '2'));
    setAreaUnit(calc.areaUnit || 'acres');
    setHarvestQuantity(String(calc.harvestQuantity || '50'));
    setSaleableQuantity(String(calc.saleableQuantity || calc.harvestQuantity || '48'));
    setQuantityUnit(calc.quantityUnit || 'quintals');
    setExpectedSellingPrice(String(calc.expectedSellingPrice || '2400'));
    setCostMode(calc.costMode || 'itemized');
    if (calc.expenses) setExpenses(calc.expenses);
    if (calc.manualTotalCost) setManualTotalCost(String(calc.manualTotalCost));
    if (calc.transportDetails) {
      setDistanceKm(String(calc.transportDetails.distanceKm || '65'));
      setRatePerKm(String(calc.transportDetails.ratePerKm || '35'));
      setTransportQuote(String(calc.transportDetails.totalQuote || '3500'));
    }
    showToast(`Loaded "${calc.title}"`, 'info');
  };

  // Delete saved calculation
  const handleDeleteSaved = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await apiFetch(`/cost-calculations/${id}`, { method: 'DELETE' });
      if (res.success) {
        showToast('Calculation deleted', 'info');
        if (activeSavedId === id) setActiveSavedId(null);
        loadSaved();
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete calculation', 'error');
    }
  };

  const handleReset = () => {
    setActiveSavedId(null);
    setTitle('');
    setCrop(availableCrops[0] || 'Onion');
    setArea('2');
    setHarvestQuantity('50');
    setSaleableQuantity('48');
    setExpectedSellingPrice('2400');
    setCostMode('itemized');
    setExpenses({
      seeds: 6000,
      fertilizerManure: 8500,
      pesticidesProtection: 4500,
      labour: 12000,
      machineryFuel: 5000,
      irrigationElectricity: 3500,
      packagingLoading: 2500,
      transportation: 4000,
      storageMarketFees: 2000,
      otherExpenses: 1500,
    });
    setManualTotalCost('49500');
    showToast('Form reset to default sample values', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="section-title">Cultivation Cost & Profit Calculator</h1>
          <p className="section-subtitle">
            Calculate your true production cost, break-even selling price, profit scenarios, and best selling mandis.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={handleReset} className="text-xs">
            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Reset
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={isSaving} className="text-xs">
            <Save className="w-3.5 h-3.5 mr-1" />
            {isSaving ? 'Saving...' : activeSavedId ? 'Update Calculation' : 'Save Calculation'}
          </Button>
        </div>
      </div>

      {/* KPI Cards: Live Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<Calculator className="w-5 h-5" />}
          label="Total Cultivation Cost"
          value={`₹${totalExpenses.toLocaleString('en-IN')}`}
          color="primary"
        />
        <KpiCard
          icon={<DollarSign className="w-5 h-5" />}
          label="Expected Gross Revenue"
          value={`₹${grossRevenue.toLocaleString('en-IN')}`}
          color="blue"
        />
        <KpiCard
          icon={netProfit >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
          label="Expected Net Profit"
          value={`₹${netProfit.toLocaleString('en-IN')}`}
          trend={`${profitMarginPercent}% margin`}
          color={netProfit >= 0 ? 'emerald' : 'error'}
        />
        <KpiCard
          icon={<Layers className="w-5 h-5" />}
          label="Break-Even Price"
          value={`₹${breakEvenPrice.toLocaleString('en-IN')}/q`}
          color="amber"
        />
      </div>

      {/* Main Grid: Inputs on Left, Results & Markets on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Crop & Production Details */}
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-bold text-brand-dark flex items-center gap-2 text-base">
                <span className="w-6 h-6 rounded-full bg-brand-light text-brand-primary text-xs flex items-center justify-center font-bold">1</span>
                Crop & Harvest Details
              </h2>
              {activeSavedId && (
                <span className="text-xs text-brand-primary font-medium bg-brand-light px-2 py-0.5 rounded-full">
                  Editing Saved Record
                </span>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-muted block mb-1">
                Calculation Title / Label (Optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Kharif Onion Block A"
                className="input-field text-sm py-1.5"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-neutral-muted block mb-1">
                  Crop <span className="text-status-error">*</span>
                </label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="input-field text-sm py-2"
                >
                  {availableCrops.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-muted block mb-1">
                  Cultivated Area <span className="text-status-error">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="input-field text-sm py-2 flex-1"
                  />
                  <select
                    value={areaUnit}
                    onChange={(e) => setAreaUnit(e.target.value)}
                    className="input-field text-sm py-2 w-28"
                  >
                    <option value="acres">Acres</option>
                    <option value="hectares">Hectares</option>
                    <option value="guntha">Guntha</option>
                    <option value="bigha">Bigha</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-neutral-muted block mb-1">
                  Total Harvest Output
                </label>
                <input
                  type="number"
                  min="0.1"
                  value={harvestQuantity}
                  onChange={(e) => setHarvestQuantity(e.target.value)}
                  className="input-field text-sm py-2"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-muted block mb-1">
                  Saleable Quantity <span className="text-status-error">*</span>
                </label>
                <input
                  type="number"
                  min="0.1"
                  value={saleableQuantity}
                  onChange={(e) => setSaleableQuantity(e.target.value)}
                  className="input-field text-sm py-2"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-muted block mb-1">
                  Quantity Unit
                </label>
                <select
                  value={quantityUnit}
                  onChange={(e) => setQuantityUnit(e.target.value)}
                  className="input-field text-sm py-2"
                >
                  <option value="quintals">Quintals (q)</option>
                  <option value="tonnes">Tonnes (t)</option>
                  <option value="kg">Kilograms (kg)</option>
                </select>
              </div>
            </div>

            <p className="text-xs text-neutral-muted bg-gray-50 p-2.5 rounded-lg border border-gray-100">
              <Info className="w-3.5 h-3.5 inline text-brand-primary mr-1" />
              Saleable quantity accounts for post-harvest sorting, culling, and moisture loss. Calculated pricing is based on {saleableQuintals} saleable quintals.
            </p>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-neutral-muted">
                  Expected Selling Price (₹/quintal) <span className="text-status-error">*</span>
                </label>
                <button
                  type="button"
                  onClick={fetchMandiPrice}
                  className="text-xs text-brand-primary hover:underline flex items-center gap-1 font-medium"
                >
                  <Sparkles className="w-3 h-3" /> Use Latest Mandi Price
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-muted text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  value={expectedSellingPrice}
                  onChange={(e) => setExpectedSellingPrice(e.target.value)}
                  className="input-field text-sm py-2 pl-8 font-semibold text-brand-dark"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Cost Mode & Expense Entries */}
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-bold text-brand-dark flex items-center gap-2 text-base">
                <span className="w-6 h-6 rounded-full bg-brand-light text-brand-primary text-xs flex items-center justify-center font-bold">2</span>
                Cultivation & Marketing Costs
              </h2>
              {/* Cost mode tabs */}
              <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setCostMode('itemized')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    costMode === 'itemized' ? 'bg-white text-brand-dark shadow-sm' : 'text-neutral-muted hover:text-brand-dark'
                  }`}
                >
                  Itemized Expenses
                </button>
                <button
                  type="button"
                  onClick={() => setCostMode('manual')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    costMode === 'manual' ? 'bg-white text-brand-dark shadow-sm' : 'text-neutral-muted hover:text-brand-dark'
                  }`}
                >
                  Enter Total Only
                </button>
              </div>
            </div>

            {costMode === 'manual' ? (
              <div className="p-4 bg-gray-50 rounded-xl space-y-3">
                <label className="text-xs font-semibold text-neutral-muted block">
                  Total Cultivation & Marketing Expenses (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-neutral-muted text-sm">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={manualTotalCost}
                    onChange={(e) => setManualTotalCost(e.target.value)}
                    className="input-field text-base py-2 pl-8 font-bold text-brand-dark"
                    placeholder="Enter all combined expenses"
                  />
                </div>
                <p className="text-xs text-neutral-muted">
                  Use this mode if you already track your season expenses as a single lump-sum figure.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Seeds & Planting Material (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.seeds}
                      onChange={(e) => setExpenses({ ...expenses, seeds: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Fertilizer & Manure (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.fertilizerManure}
                      onChange={(e) => setExpenses({ ...expenses, fertilizerManure: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Pesticides & Crop Protection (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.pesticidesProtection}
                      onChange={(e) => setExpenses({ ...expenses, pesticidesProtection: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Labour (Sowing, Weeding, Harvest) (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.labour}
                      onChange={(e) => setExpenses({ ...expenses, labour: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Machinery, Equipment & Fuel (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.machineryFuel}
                      onChange={(e) => setExpenses({ ...expenses, machineryFuel: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Irrigation & Electricity (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.irrigationElectricity}
                      onChange={(e) => setExpenses({ ...expenses, irrigationElectricity: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Packaging, Gunny Bags & Loading (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.packagingLoading}
                      onChange={(e) => setExpenses({ ...expenses, packagingLoading: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-muted block mb-1">Storage, Mandi Fees & Cess (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={expenses.storageMarketFees}
                      onChange={(e) => setExpenses({ ...expenses, storageMarketFees: parseFloat(e.target.value) || 0 })}
                      className="input-field text-sm py-1.5"
                    />
                  </div>
                </div>

                {/* Transportation Section */}
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-dark flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-brand-primary" /> Transportation Cost Estimation
                    </span>
                    <div className="flex text-xs font-medium gap-3">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="transMode"
                          checked={transportMode === 'perKm'}
                          onChange={() => setTransportMode('perKm')}
                        />
                        Per-km Rate
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="transMode"
                          checked={transportMode === 'quote'}
                          onChange={() => setTransportMode('quote')}
                        />
                        Fixed Quote
                      </label>
                    </div>
                  </div>

                  {transportMode === 'perKm' ? (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-neutral-muted block mb-1">Est. Distance to Mandi (km)</span>
                        <input
                          type="number"
                          min="0"
                          value={distanceKm}
                          onChange={(e) => setDistanceKm(e.target.value)}
                          className="input-field text-xs py-1"
                        />
                      </div>
                      <div>
                        <span className="text-neutral-muted block mb-1">Freight Rate (₹/km)</span>
                        <input
                          type="number"
                          min="0"
                          value={ratePerKm}
                          onChange={(e) => setRatePerKm(e.target.value)}
                          className="input-field text-xs py-1"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span className="text-xs text-neutral-muted block mb-1">Total Transporter Quote (₹)</span>
                      <input
                        type="number"
                        min="0"
                        value={transportQuote}
                        onChange={(e) => setTransportQuote(e.target.value)}
                        className="input-field text-xs py-1"
                      />
                    </div>
                  )}

                  <div className="flex justify-between items-center text-xs pt-1 border-t border-gray-200">
                    <span className="text-neutral-muted font-medium">Calculated Transport Cost:</span>
                    <span className="font-bold text-brand-dark">₹{expenses.transportation.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-neutral-muted block mb-1">Other Miscellaneous Expenses (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={expenses.otherExpenses}
                    onChange={(e) => setExpenses({ ...expenses, otherExpenses: parseFloat(e.target.value) || 0 })}
                    className="input-field text-sm py-1.5"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Profitability Analysis & Best Mandi (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card: Profitability Breakdown */}
          <div className="card p-5 space-y-4">
            <h2 className="font-bold text-brand-dark flex items-center justify-between text-base border-b pb-3">
              <span>Cost & Profit Summary</span>
              <Badge variant={netProfit >= 0 ? 'success' : 'error'}>
                {netProfit >= 0 ? 'PROFITABLE' : 'LOSS RISK'}
              </Badge>
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-neutral-muted">Saleable Output:</span>
                <span className="font-semibold text-brand-dark">{saleableQuintals} quintals</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-neutral-muted">Selling Price Used:</span>
                <span className="font-semibold text-brand-dark">₹{pricePerQ}/quintal</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-neutral-muted">Total Cultivation & Marketing Cost:</span>
                <span className="font-bold text-brand-dark">₹{totalExpenses.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-neutral-muted">Expected Gross Revenue:</span>
                <span className="font-bold text-brand-dark">₹{grossRevenue.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-2 rounded-lg bg-gray-50 px-2 font-bold text-base">
                <span className={netProfit >= 0 ? 'text-brand-dark' : 'text-status-error'}>
                  Net {netProfit >= 0 ? 'Profit' : 'Loss'}:
                </span>
                <span className={netProfit >= 0 ? 'text-brand-emerald' : 'text-status-error'}>
                  {netProfit >= 0 ? '+' : ''}₹{netProfit.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
                <p className="text-xs text-neutral-muted">Cost per Quintal</p>
                <p className="text-base font-bold text-brand-dark">₹{costPerQuintal}/q</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
                <p className="text-xs text-neutral-muted">Profit per Quintal</p>
                <p className={`text-base font-bold ${profitPerQuintal >= 0 ? 'text-brand-emerald' : 'text-status-error'}`}>
                  {profitPerQuintal >= 0 ? '+' : ''}₹{profitPerQuintal}/q
                </p>
              </div>
            </div>
          </div>

          {/* Card: Price Scenarios */}
          <div className="card p-5 space-y-3">
            <h3 className="font-bold text-brand-dark text-sm flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-brand-primary" />
              Price Sensitivity Scenarios
            </h3>
            <p className="text-xs text-neutral-muted">
              Estimated returns if market rates deviate by ±15% during harvest.
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg border border-red-100 bg-red-50/50 flex justify-between items-center">
                <div>
                  <span className="font-bold text-red-800 block">Low Market Price (₹{lowPrice}/q)</span>
                  <span className="text-neutral-muted">Gross Revenue: ₹{lowRevenue.toLocaleString('en-IN')}</span>
                </div>
                <span className={`font-bold text-sm ${lowProfit >= 0 ? 'text-brand-dark' : 'text-status-error'}`}>
                  {lowProfit >= 0 ? '+' : ''}₹{lowProfit.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="p-2.5 rounded-lg border border-blue-100 bg-blue-50/50 flex justify-between items-center">
                <div>
                  <span className="font-bold text-blue-800 block">Expected Price (₹{pricePerQ}/q)</span>
                  <span className="text-neutral-muted">Gross Revenue: ₹{grossRevenue.toLocaleString('en-IN')}</span>
                </div>
                <span className="font-bold text-sm text-brand-dark">
                  ₹{netProfit.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="p-2.5 rounded-lg border border-emerald-100 bg-emerald-50/50 flex justify-between items-center">
                <div>
                  <span className="font-bold text-emerald-800 block">High Market Price (₹{highPrice}/q)</span>
                  <span className="text-neutral-muted">Gross Revenue: ₹{highRevenue.toLocaleString('en-IN')}</span>
                </div>
                <span className="font-bold text-sm text-brand-emerald">
                  +₹{highProfit.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Card: Best Selling Mandi Recommendation */}
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-brand-dark text-sm flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-brand-primary" />
                Best Mandi Recommendation
              </h3>
              <Badge variant="info">Live Compare</Badge>
            </div>

            {isLoadingRecs ? (
              <div className="py-6 text-center text-xs text-neutral-muted">
                Comparing potential selling mandis...
              </div>
            ) : recError ? (
              <p className="text-xs text-status-error">{recError}</p>
            ) : recommendations?.recommendedMarket ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-900 text-sm flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                      Recommended: {recommendations.recommendedMarket.market}
                    </span>
                    <span className="font-bold text-brand-emerald">
                      ₹{recommendations.recommendedMarket.modalPrice}/q
                    </span>
                  </div>
                  <p className="text-emerald-800 text-xs">
                    {recommendations.rationale}
                  </p>
                  <div className="pt-2 flex justify-between text-xs border-t border-emerald-200/60 font-semibold text-emerald-950">
                    <span>Est. Net Realization:</span>
                    <span>₹{recommendations.recommendedMarket.estimatedNetRealization.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Candidate Markets Mini-List */}
                <div className="space-y-1.5">
                  <p className="font-semibold text-neutral-muted">Alternative Mandis Comparison:</p>
                  {recommendations.candidateMarkets.slice(0, 4).map((c) => (
                    <div
                      key={c.market}
                      className="p-2 rounded-lg bg-gray-50 border border-gray-100 flex justify-between items-center"
                    >
                      <div>
                        <span className="font-semibold text-brand-dark">{c.market}</span>
                        <span className="text-neutral-muted ml-1.5">
                          (₹{c.modalPrice}/q &middot; ~{c.distanceKm} km)
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-brand-dark block">
                          ₹{c.estimatedNetRealization.toLocaleString('en-IN')}
                        </span>
                        {c.differenceFromBest < 0 && (
                          <span className="text-status-error text-[10px]">
                            -₹{Math.abs(c.differenceFromBest).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-neutral-muted italic">
                  {recommendations.uncertaintyWarning}
                </p>
              </div>
            ) : (
              <p className="text-xs text-neutral-muted">No comparison markets found for {crop}.</p>
            )}
          </div>
        </div>
      </div>

      {/* Saved Calculations Section */}
      <div className="card p-5 space-y-4">
        <h2 className="font-bold text-brand-dark text-base flex items-center justify-between">
          <span>Saved Cultivation Cost Records</span>
          <span className="text-xs text-neutral-muted font-normal">
            {savedCalculations.length} records saved
          </span>
        </h2>

        {isLoadingSaved ? (
          <div className="py-8 text-center text-sm text-neutral-muted">Loading saved calculations...</div>
        ) : savedCalculations.length === 0 ? (
          <EmptyState
            icon={Calculator}
            title="No calculations saved yet"
            message="Calculate your costs above and click 'Save Calculation' to keep a permanent history for your crops."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedCalculations.map((item) => (
              <div
                key={item._id}
                onClick={() => handleLoadSaved(item)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  activeSavedId === item._id
                    ? 'border-brand-primary bg-brand-light/30 ring-1 ring-brand-primary'
                    : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-bold text-brand-dark text-sm">{item.title}</h4>
                    <p className="text-xs text-neutral-muted">
                      {item.crop} &middot; {item.area} {item.areaUnit} &middot; {item.saleableQuantity} {item.quantityUnit}
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSaved(item._id, e)}
                    className="p-1 text-neutral-muted hover:text-status-error transition-colors"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100">
                  <div>
                    <span className="text-neutral-muted block">Total Cost:</span>
                    <span className="font-semibold text-brand-dark">
                      ₹{item.metrics?.totalCost?.toLocaleString('en-IN') || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-muted block">Net Profit:</span>
                    <span
                      className={`font-semibold ${
                        (item.metrics?.netProfit || 0) >= 0 ? 'text-brand-emerald' : 'text-status-error'
                      }`}
                    >
                      ₹{item.metrics?.netProfit?.toLocaleString('en-IN') || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-muted block">Break-even:</span>
                    <span className="font-semibold text-brand-dark">
                      ₹{item.metrics?.breakEvenPricePerQuintal || '—'}/q
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-muted block">Saved on:</span>
                    <span className="text-neutral-muted">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : '—'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
