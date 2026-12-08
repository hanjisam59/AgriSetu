import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Wallet, AlertCircle, Sprout,
  RefreshCw, Database, Info, Calculator, ArrowRight, CheckCircle2,
} from 'lucide-react';
import KpiCard from '../../components/common/KpiCard';
import FilterPanel from '../../components/common/FilterPanel';
import PriceChart from '../../components/charts/PriceChart';
import MarketComparisonChart from '../../components/charts/MarketComparisonChart';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

const API_BASE = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token') || '';
}

async function apiFetch(path, params = {}) {
  const url = new URL(`${API_BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });
  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

const UNAVAILABLE = 'Data unavailable';

function DataSourceBadge({ latestDate, dataSource }) {
  return (
    <div className="flex items-center gap-2 text-xs text-neutral-muted">
      <Database className="w-3.5 h-3.5 text-brand-primary" />
      <span>{dataSource || 'Maharashtra Mandi Prices (Agmarknet)'}</span>
      {latestDate && (
        <span className="px-2 py-0.5 bg-brand-light rounded-full text-brand-deep font-medium">
          Latest observation: {latestDate}
        </span>
      )}
    </div>
  );
}

export default function MarketIntelligence() {
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [availableCrops, setAvailableCrops] = useState([]);
  const [filters, setFilters] = useState({ state: '', district: '', market: '', date: '' });

  // Data state
  const [summary, setSummary]             = useState(null);
  const [history, setHistory]             = useState([]);
  const [comparison, setComparison]       = useState([]);
  const [districts, setDistricts]         = useState([]);
  const [markets, setMarkets]             = useState([]);
  const [suggestedMarkets, setSuggestedMarkets] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState('');
  const [latestDate, setLatestDate] = useState('');
  const [dataSource, setDataSource] = useState('');
  const requestIdRef = useRef(0);

  // Date boundaries
  const getLocalDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const now = new Date();
  const today = getLocalDate(now);
  const oneYearAgo = (() => {
    const d = new Date(now);
    d.setFullYear(d.getFullYear() - 1);
    return getLocalDate(d);
  })();

  // Load available commodities from dataset on mount
  useEffect(() => {
    apiFetch('/mandi/commodities')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setAvailableCrops(res.data);
          setSelectedCrop(res.data[0]); // default to first real commodity
        }
      })
      .catch((err) => {
        console.error('Could not load commodities:', err);
        setAvailableCrops(['Onion', 'Tomato', 'Potato', 'Wheat', 'Soybean', 'Cotton', 'Gram', 'Pomegranate']);
        setSelectedCrop('Onion');
      });
  }, []);

  // Load districts when crop changes
  useEffect(() => {
    if (!selectedCrop) {
      setDistricts([]);
      setMarkets([]);
      return;
    }
    apiFetch('/mandi/districts', { commodity: selectedCrop })
      .then(d => setDistricts(d.data || []))
      .catch(() => setDistricts([]));
  }, [selectedCrop]);

  // Load markets when crop or district changes
  useEffect(() => {
    if (!selectedCrop) { setMarkets([]); return; }
    apiFetch('/mandi/markets', { commodity: selectedCrop, district: filters.district || undefined })
      .then(d => {
        setMarkets(d.data || []);
        setSuggestedMarkets(d.suggestedMarkets || []);
      })
      .catch(() => {
        setMarkets([]);
        setSuggestedMarkets([]);
      });
  }, [selectedCrop, filters.district]);

  // Main data fetch
  const fetchData = useCallback(async (crop, activeFilters, reqId) => {
    if (!crop) {
      setSummary(null); setHistory([]); setComparison([]);
      setIsLoading(false); setError('');
      return;
    }

    setSummary(null); setHistory([]); setComparison([]);
    setError(''); setIsLoading(true);

    try {
      const params = {
        commodity: crop,
        district:  activeFilters.district || undefined,
        market:    activeFilters.market   || undefined,
      };

      let from, to;
      if (activeFilters.date) {
        const sel = new Date(activeFilters.date + 'T00:00:00');
        const f = new Date(sel); f.setDate(f.getDate() - 15);
        const t = new Date(sel); t.setDate(t.getDate() + 15);
        from = getLocalDate(f);
        to   = getLocalDate(t);
      } else {
        const f = new Date(now); f.setFullYear(f.getFullYear() - 1);
        from = getLocalDate(f);
        to   = today;
      }

      const [sumRes, histRes, cmpRes] = await Promise.all([
        apiFetch('/mandi/summary',    { ...params }),
        apiFetch('/mandi/history',    { ...params, from, to, limit: 365 }),
        apiFetch('/mandi/comparison', { commodity: crop, district: activeFilters.district || undefined, limit: 15 }),
      ]);

      if (reqId !== requestIdRef.current) return;

      setSummary(sumRes.data || null);
      setHistory(histRes.data || []);
      setComparison(cmpRes.data || []);
      setLatestDate(sumRes.latestDate || histRes.latestDate || '');
      setDataSource(histRes.dataSource || '');
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(err.message || 'Unable to load market data. Please try again.');
    } finally {
      if (reqId === requestIdRef.current) setIsLoading(false);
    }
  }, [today]);

  useEffect(() => {
    const reqId = ++requestIdRef.current;
    fetchData(selectedCrop, filters, reqId);
  }, [selectedCrop, filters, fetchData]);

  const handleCropChange = (e) => {
    setSelectedCrop(e.target.value);
    setFilters({ state: '', district: '', market: '', date: '' });
  };

  const handleFilterChange = (key, val) => {
    let v = val;
    if (key === 'date' && val) {
      if (val < oneYearAgo) v = oneYearAgo;
      if (val > today) v = today;
    }
    setFilters(prev => ({ ...prev, [key]: v }));
  };

  const resetFilters = () => setFilters({ state: '', district: '', market: '', date: '' });

  // Derived display values
  const hasData = Boolean(summary) || history.length > 0 || comparison.length > 0;
  const modal         = summary?.modal      ?? null;
  const minPrice      = summary?.min        ?? null;
  const maxPrice      = summary?.max        ?? null;
  const trendPct      = summary?.trendPct   ?? null;
  const latestObsDate = summary?.latestDate ?? null;

  // Chart data: history -> PriceChart format
  const chartData = history.map(r => ({
    date:  r.date,
    price: r.modal,
    min:   r.min,
    max:   r.max,
  }));

  // Comparison chart data
  const comparisonChartData = comparison.map(r => ({
    market:         r.market,
    currentPrice:   r.modal,
    predictedPrice: r.modal,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="section-title">Market Intelligence</h1>
          <p className="section-subtitle">
            Authentic Maharashtra mandi price trends from Agmarknet — compare mandis and plan your harvest sale.
          </p>
        </div>
        <Link to="/farmer/profit-calculator">
          <Button variant="outline" className="text-xs">
            <Calculator className="w-3.5 h-3.5 mr-1" />
            Calculate Profit & Transport
          </Button>
        </Link>
      </div>

      {/* Crop selection */}
      <div className="card p-4">
        <label htmlFor="market-crop" className="text-sm font-semibold text-brand-dark mb-2 block">
          Select Crop <span className="text-status-error">*</span>
        </label>
        <select
          id="market-crop"
          value={selectedCrop}
          onChange={handleCropChange}
          className="input-field text-sm py-2 max-w-md font-semibold text-brand-dark"
        >
          <option value="">Select a crop from dataset</option>
          {availableCrops.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <p className="text-xs text-neutral-muted mt-2">
          Commodity options are loaded directly from the Maharashtra mandi dataset.
        </p>
      </div>

      {/* Filters */}
      <div>
        <FilterPanel
          isOpen={filtersOpen}
          onToggle={() => setFiltersOpen(!filtersOpen)}
          disabled={false}
          filters={[
            {
              key: 'state',
              label: 'State',
              value: filters.state,
              type: 'text',
              placeholder: 'Type or select state...',
              options: ['Maharashtra'],
            },
            {
              key: 'district',
              label: 'District',
              value: filters.district,
              type: 'text',
              placeholder: 'Type or select district...',
              options: districts,
            },
            {
              key: 'market',
              label: 'Market',
              value: filters.market,
              type: 'text',
              placeholder: 'Type or select market...',
              options: markets,
            },
            {
              key: 'date',
              label: 'Date',
              value: filters.date,
              type: 'date',
              min: oneYearAgo,
              max: today,
              placeholder: 'Select date',
            },
          ]}
          onFilterChange={handleFilterChange}
          onReset={resetFilters}
        />
      </div>

      {/* Content area */}
      {!selectedCrop ? (
        <EmptyState
          icon={Sprout}
          title="Select a crop to view market intelligence."
          message="Choose a crop above to see current prices, price trends and market comparison."
        />
      ) : isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertCircle} title="Couldn't load market data" message={error} />
      ) : !hasData ? (
        <div className="card p-6 text-center space-y-4">
          <EmptyState
            icon={AlertCircle}
            title="No records found for this combination"
            message={`No mandi records found for ${selectedCrop}${filters.district ? ` in ${filters.district}` : ''}${filters.market ? `, ${filters.market}` : ''}.`}
          />
          {suggestedMarkets.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-neutral-muted mb-2">
                Records for {selectedCrop} are available in these mandis:
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {suggestedMarkets.map((sm) => (
                  <button
                    key={sm}
                    onClick={() => setFilters((prev) => ({ ...prev, market: sm }))}
                    className="px-3 py-1 bg-brand-light text-brand-primary text-xs rounded-full font-medium hover:bg-brand-primary hover:text-white transition-all"
                  >
                    {sm}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Data source badge & observation date */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <DataSourceBadge latestDate={latestDate} dataSource={dataSource} />
            {latestObsDate && (
              <span className="text-xs text-neutral-muted bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                Observation Date: <strong className="text-brand-dark">{latestObsDate}</strong>
              </span>
            )}
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Latest Modal Price"
              value={modal != null ? `₹${modal.toLocaleString('en-IN')}/q` : UNAVAILABLE}
              color="primary"
            />
            <KpiCard
              icon={<TrendingDown className="w-5 h-5" />}
              label="Min Price"
              value={minPrice != null ? `₹${minPrice.toLocaleString('en-IN')}/q` : UNAVAILABLE}
              color="blue"
            />
            <KpiCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Max Price"
              value={maxPrice != null ? `₹${maxPrice.toLocaleString('en-IN')}/q` : UNAVAILABLE}
              color="emerald"
            />
            <KpiCard
              icon={<Wallet className="w-5 h-5" />}
              label="30-Day Trend"
              value={
                trendPct != null
                  ? `${trendPct >= 0 ? '+' : ''}${trendPct}%`
                  : UNAVAILABLE
              }
              trend={trendPct != null ? `${trendPct >= 0 ? '+' : ''}${trendPct}%` : undefined}
              color="amber"
            />
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="text-base font-bold text-brand-dark mb-1">Historical Price Trend</h3>
              <p className="text-xs text-neutral-muted mb-4">
                {selectedCrop}{filters.market ? ` · ${filters.market}` : ''} — Agmarknet historical observations
              </p>
              {chartData.length > 0 ? (
                <PriceChart data={chartData} />
              ) : (
                <p className="text-sm text-neutral-muted py-8 text-center">
                  No price history available for the selected filters.
                </p>
              )}
            </div>
            <div className="card p-6">
              <h3 className="text-base font-bold text-brand-dark mb-1">Market Comparison</h3>
              <p className="text-xs text-neutral-muted mb-4">
                Latest modal price per market for {selectedCrop}
              </p>
              {comparisonChartData.length > 0 ? (
                <MarketComparisonChart data={comparisonChartData} />
              ) : (
                <p className="text-sm text-neutral-muted py-8 text-center">
                  No market comparison data available.
                </p>
              )}
            </div>
          </div>

          {/* Market Comparison Table */}
          {comparison.length > 0 && (
            <div className="card overflow-hidden">
              <div className="p-6 pb-4 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h3 className="text-base font-bold text-brand-dark">Market Price Comparison</h3>
                  <p className="text-xs text-neutral-muted">
                    Showing latest Agmarknet observations for {selectedCrop} across Maharashtra mandis
                  </p>
                </div>
                <Link to="/farmer/profit-calculator">
                  <Button variant="ghost" className="text-xs">
                    Compare Transport & Net Realization <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-neutral-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Market</th>
                      <th className="px-4 py-3 text-left font-medium">District</th>
                      <th className="px-4 py-3 text-left font-medium">Modal Price (₹/q)</th>
                      <th className="px-4 py-3 text-left font-medium">Min (₹/q)</th>
                      <th className="px-4 py-3 text-left font-medium">Max (₹/q)</th>
                      <th className="px-4 py-3 text-left font-medium">Observed On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {comparison.map((m, idx) => (
                      <tr
                        key={`${m.market}-${m.district}-${idx}`}
                        className={`hover:bg-gray-50/50 ${idx === 0 ? 'bg-brand-light/20 font-medium' : ''}`}
                      >
                        <td className="px-4 py-3 font-semibold text-brand-dark">{m.market}</td>
                        <td className="px-4 py-3 text-neutral-muted">{m.district}</td>
                        <td className="px-4 py-3 font-bold text-brand-primary">
                          ₹{m.modal.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">₹{m.min.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3">₹{m.max.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-neutral-muted">{m.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Explicit Notice */}
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-blue-800">
                <p className="font-semibold mb-0.5">Historical Mandi Data Transparency Notice</p>
                <p>
                  All prices shown are actual historical mandi records from Agmarknet (Ministry of Agriculture & Farmers Welfare, Govt. of India). Each record displays its true observation date. These figures represent recorded mandi arrivals and are not fabricated live tickers.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
