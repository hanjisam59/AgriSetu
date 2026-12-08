import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Calendar, Info, AlertCircle, RefreshCw,
  BarChart2, Clock, CheckCircle2, ShieldAlert,
} from 'lucide-react';
import KpiCard from '../../components/common/KpiCard';
import PriceChart from '../../components/charts/PriceChart';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';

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

export default function PricePrediction() {
  const [availableCrops, setAvailableCrops] = useState([]);
  const [selectedCrop, setSelectedCrop]     = useState('');
  const [selectedMarket, setSelectedMarket] = useState('');
  const [markets, setMarkets]               = useState([]);
  const [horizonDays, setHorizonDays]       = useState(7); // 7, 14, 30

  const [history, setHistory]               = useState([]);
  const [summary, setSummary]               = useState(null);
  const [forecast, setForecast]             = useState(null);
  const [forecastMeta, setForecastMeta]     = useState(null);

  const [isLoadingHistory, setIsLoadingHistory]   = useState(false);
  const [isLoadingForecast, setIsLoadingForecast] = useState(false);
  const [historyError, setHistoryError]           = useState('');
  const [forecastError, setForecastError]         = useState('');

  const histReqRef     = useRef(0);
  const forecastReqRef = useRef(0);

  // Load available commodities on mount
  useEffect(() => {
    apiFetch('/mandi/commodities')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setAvailableCrops(res.data);
          setSelectedCrop(res.data[0]);
        }
      })
      .catch((err) => {
        console.error('Failed to load commodities:', err);
        setAvailableCrops(['Onion', 'Tomato', 'Potato', 'Wheat', 'Soybean', 'Cotton', 'Gram', 'Pomegranate']);
        setSelectedCrop('Onion');
      });
  }, []);

  // Load markets when crop changes
  useEffect(() => {
    if (!selectedCrop) {
      setMarkets([]);
      setSelectedMarket('');
      return;
    }
    apiFetch('/mandi/markets', { commodity: selectedCrop })
      .then((d) => {
        setMarkets(d.data || []);
        setSelectedMarket('');
      })
      .catch(() => setMarkets([]));
  }, [selectedCrop]);

  // Load history when crop + market changes
  const loadHistory = useCallback(async (crop, market) => {
    if (!crop) {
      setHistory([]);
      setSummary(null);
      setHistoryError('');
      setIsLoadingHistory(false);
      return;
    }
    const reqId = ++histReqRef.current;
    setHistory([]);
    setSummary(null);
    setHistoryError('');
    setIsLoadingHistory(true);

    const today = new Date();
    const from = new Date(today);
    from.setFullYear(from.getFullYear() - 2);
    const toStr   = today.toISOString().slice(0, 10);
    const fromStr = from.toISOString().slice(0, 10);

    try {
      const [histRes, sumRes] = await Promise.all([
        apiFetch('/mandi/history', {
          commodity: crop,
          market:    market || undefined,
          from:      fromStr,
          to:        toStr,
          limit:     500,
        }),
        apiFetch('/mandi/summary', { commodity: crop, market: market || undefined }),
      ]);
      if (reqId !== histReqRef.current) return;
      setHistory(histRes.data || []);
      setSummary(sumRes.data || null);
    } catch (err) {
      if (reqId !== histReqRef.current) return;
      setHistoryError(err.message || 'Failed to load price history');
    } finally {
      if (reqId === histReqRef.current) setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(selectedCrop, selectedMarket);
    setForecast(null);
    setForecastMeta(null);
    setForecastError('');
  }, [selectedCrop, selectedMarket, loadHistory]);

  // Generate historical baseline forecast
  const generateForecast = useCallback(async () => {
    if (!selectedCrop || history.length === 0) return;
    const reqId = ++forecastReqRef.current;
    setForecast(null);
    setForecastMeta(null);
    setForecastError('');
    setIsLoadingForecast(true);

    try {
      const district =
        history.find((h) => (selectedMarket ? h.market === selectedMarket : true))?.district ||
        history[0]?.district ||
        '';
      const market = selectedMarket || history[0]?.market || '';

      const res = await apiFetch('/mandi/forecast', {
        commodity: selectedCrop,
        market,
        district,
        days: horizonDays,
      });

      if (reqId !== forecastReqRef.current) return;

      if (res.forecast) {
        setForecast(res.forecast || []);
        setForecastMeta({
          method: res.method,
          method_description: res.method_description,
          disclaimer: res.disclaimer,
          reference_date: res.reference_date,
          last_observed_date: res.last_observed_date,
          last_observed_price: res.last_observed_price,
          used_broader_market_estimate: res.used_broader_market_estimate,
          broader_estimate_note: res.broader_estimate_note,
          historical_context: res.historical_context,
          days: res.days,
        });
      } else if (res.message) {
        setForecastError(res.message);
      }
    } catch (err) {
      if (reqId !== forecastReqRef.current) return;
      setForecastError(err.message || 'Failed to generate price projection');
    } finally {
      if (reqId === forecastReqRef.current) setIsLoadingForecast(false);
    }
  }, [selectedCrop, selectedMarket, history, horizonDays]);

  // Chart data: history + forecast overlay
  const combinedChartData = [
    ...history.slice(Math.max(0, history.length - 45)).map((h) => ({
      date: h.date,
      price: h.modal,
    })),
    ...(forecast || []).map((f) => ({
      date: f.date,
      predicted: f.price,
    })),
  ];

  const latestModal = summary?.modal ?? null;
  const trendPct    = summary?.trendPct ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Market Price Prediction & Baseline Forecast</h1>
        <p className="section-subtitle">
          Agmarknet historical price series and defensible statistical baseline projections for Maharashtra mandis.
        </p>
      </div>

      {/* Selection Filters */}
      <div className="card p-4 grid sm:grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-semibold text-brand-dark mb-1.5 block">
            Crop <span className="text-status-error">*</span>
          </label>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="input-field text-sm py-2 font-medium"
          >
            <option value="">Select a crop from dataset</option>
            {availableCrops.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-brand-dark mb-1.5 block">
            Market Mandi <span className="text-xs text-neutral-muted">(optional)</span>
          </label>
          <select
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
            disabled={!selectedCrop || markets.length === 0}
            className="input-field text-sm py-2 disabled:opacity-50"
          >
            <option value="">All markets</option>
            {markets.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-brand-dark mb-1.5 block">
            Forecast Horizon
          </label>
          <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-semibold">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setHorizonDays(d)}
                className={`flex-1 py-2 rounded-md transition-all ${
                  horizonDays === d ? 'bg-white text-brand-dark shadow-sm' : 'text-neutral-muted hover:text-brand-dark'
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty / Loading States */}
      {!selectedCrop ? (
        <EmptyState
          icon={TrendingUp}
          title="Select a crop to view price predictions"
          message="Choose a crop above to see historical observations and generate a baseline projection."
        />
      ) : isLoadingHistory ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : historyError ? (
        <EmptyState icon={AlertCircle} title="Couldn't load price history" message={historyError} />
      ) : history.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="No historical data"
          message={`No mandi records found for ${selectedCrop}${selectedMarket ? ` in ${selectedMarket}` : ''}.`}
        />
      ) : (
        <>
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Latest Observed Modal Price"
              value={latestModal != null ? `₹${latestModal.toLocaleString('en-IN')}/q` : 'N/A'}
              color="primary"
            />
            <KpiCard
              icon={trendPct != null && trendPct >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              label="30-Day Historical Trend"
              value={trendPct != null ? `${trendPct >= 0 ? '+' : ''}${trendPct}%` : 'N/A'}
              trend={trendPct != null ? `${trendPct >= 0 ? '+' : ''}${trendPct}%` : undefined}
              color="emerald"
            />
            <KpiCard
              icon={<Calendar className="w-5 h-5" />}
              label="Last Observation Date"
              value={summary?.latestDate || 'N/A'}
              color="blue"
            />
            <KpiCard
              icon={<Clock className="w-5 h-5" />}
              label="Forecast Horizon Selected"
              value={`${horizonDays} days`}
              color="amber"
            />
          </div>

          {/* Unified Price Chart */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h3 className="text-base font-bold text-brand-dark">
                  Historical Price Trend & Baseline Projection
                </h3>
                <p className="text-xs text-neutral-muted mt-0.5">
                  {selectedCrop}{selectedMarket ? ` · ${selectedMarket}` : ''} — Agmarknet historical series with {horizonDays}-day projection overlay
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-brand-primary" /> Actual Mandi Price
                </div>
                {forecast && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 border-t-2 border-amber-500 border-dashed" /> Baseline Projection
                  </div>
                )}
              </div>
            </div>

            <PriceChart data={combinedChartData} />
          </div>

          {/* Forecast Execution & Results Card */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h3 className="text-base font-bold text-brand-dark">
                  {horizonDays}-Day Historical-Baseline Estimate
                </h3>
                <p className="text-xs text-neutral-muted">
                  Defensible projection based on past rolling observations and volatility bounds.
                </p>
              </div>
              <button
                onClick={generateForecast}
                disabled={isLoadingForecast}
                className="btn-primary gap-2 text-sm py-2 px-4 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingForecast ? 'animate-spin' : ''}`} />
                {forecast ? 'Recalculate Estimate' : `Generate ${horizonDays}-Day Estimate`}
              </button>
            </div>

            {/* Methodology & Transparency Banner */}
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 space-y-1">
                  <p className="font-bold">Defensible Historical Baseline Notice</p>
                  <p>
                    {forecastMeta?.disclaimer ||
                      'This estimate uses a rolling median and short-term price momentum from historical Agmarknet records. It is explicitly a statistical baseline and not an ML model forecast. Real market prices vary with daily arrivals and seasonal conditions.'}
                  </p>
                </div>
              </div>
            </div>

            {forecastMeta?.used_broader_market_estimate && (
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-800">
                <strong>Broader Market Fallback Used: </strong>
                {forecastMeta.broader_estimate_note}
              </div>
            )}

            {forecastError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {forecastError}
              </div>
            )}

            {isLoadingForecast ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : forecast ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Badge variant="info">Method: {forecastMeta?.method || 'historical_baseline'}</Badge>
                    <span className="text-neutral-muted">
                      Reference Date: <strong>{forecastMeta?.reference_date}</strong>
                    </span>
                    <span className="text-neutral-muted">
                      Base Price: <strong>₹{forecastMeta?.last_observed_price}/q</strong>
                    </span>
                  </div>
                  {forecastMeta?.historical_context && (
                    <span className="text-neutral-muted">
                      Observed Volatility: {forecastMeta.historical_context.observed_volatility_pct}%
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-neutral-muted">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium">Projection Date</th>
                        <th className="px-4 py-3 text-left font-medium">Estimated Modal Price (₹/q)</th>
                        <th className="px-4 py-3 text-left font-medium">Estimated Range (Min – Max)</th>
                        <th className="px-4 py-3 text-left font-medium">Projection Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {forecast.map((f) => (
                        <tr key={f.date} className="hover:bg-gray-50/50">
                          <td className="px-4 py-3 font-medium text-brand-dark">{f.date}</td>
                          <td className="px-4 py-3 font-bold text-brand-primary">
                            ₹{f.price.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 text-xs text-neutral-muted">
                            ₹{f.min_estimate.toLocaleString('en-IN')} – ₹{f.max_estimate.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 text-neutral-muted text-xs">
                            Rolling Median Baseline
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-sm text-neutral-muted text-center py-6">
                Click &ldquo;Generate {horizonDays}-Day Estimate&rdquo; above to calculate statistical baseline projections for {selectedCrop}.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
