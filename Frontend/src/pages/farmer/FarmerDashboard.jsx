import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package, Users, Receipt, Wallet, TrendingUp, Bell, ArrowRight,
  ScanLine, BarChart3, Calculator, Store, MapPin, Calendar, Clock
} from 'lucide-react';
import KpiCard from '../../components/common/KpiCard';
import Badge from '../../components/common/Badge';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

export default function FarmerDashboard() {
  const {
    cropLots,
    offers,
    notifications,
    user,
    fetchNotifications,
    activeRequirements,
    fetchActiveRequirements,
    costCalculations,
    fetchCostCalculations,
  } = useApp();

  const [marketPrices, setMarketPrices] = useState([]);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [selectedCommodity, setSelectedCommodity] = useState('Wheat');

  const currentUserId = String(user?._id || user?.id || '');

  // Refresh notifications, requirements, and cost calculations on load
  useEffect(() => {
    fetchNotifications();
    fetchActiveRequirements();
    if (fetchCostCalculations) {
      fetchCostCalculations();
    }
  }, [fetchNotifications, fetchActiveRequirements, fetchCostCalculations]);

  const farmerCrops = cropLots.filter(
    (c) =>
      !user ||
      String(c.farmerId || '') === currentUserId ||
      String(c.farmer || '') === currentUserId ||
      String(c.farmer?._id || '') === currentUserId
  );
  const activeCrops = farmerCrops.filter((c) => c.status === 'published');
  const pendingOffers = offers.filter(
    (o) => o.status === 'Pending' && (String(o.toId || '') === currentUserId || !o.toId)
  );
  const farmerNotifs = notifications.filter(
    (n) => n.role === 'farmer' && (!n.userId || String(n.userId) === currentUserId) && !n.read
  );

  // Set default commodity from farmer's active crops if available
  useEffect(() => {
    if (activeCrops.length > 0 && activeCrops[0]?.crop) {
      setSelectedCommodity(activeCrops[0].crop);
    }
  }, [activeCrops.length]);

  // Fetch real Agmarknet mandi prices for the primary commodity
  useEffect(() => {
    let active = true;
    const fetchLatestPrices = async () => {
      setLoadingMarket(true);
      try {
        const res = await api.get('/mandi/comparison', {
          params: { commodity: selectedCommodity, limit: 3 },
        });
        if (active && res.data?.success) {
          setMarketPrices(res.data.data || []);
        }
      } catch (err) {
        console.warn('Could not load mandi comparison:', err.message);
        if (active) setMarketPrices([]);
      } finally {
        if (active) setLoadingMarket(false);
      }
    };

    if (selectedCommodity) {
      fetchLatestPrices();
    }
    return () => {
      active = false;
    };
  }, [selectedCommodity]);

  // Derive buyer interest from active requirements
  const matchingRequirements = (activeRequirements || []).filter((req) => {
    if (!activeCrops.length) return true;
    return activeCrops.some(
      (c) => c.crop?.toLowerCase().trim() === req.crop?.toLowerCase().trim()
    );
  });
  const buyerInterestCount = matchingRequirements.length;

  // Potential realization from saved calculations or active crop lots
  let potentialRealizationText = '₹0';
  let potentialRealizationSubtitle = 'Not calculated yet';

  if (costCalculations && costCalculations.length > 0) {
    const latestCalc = costCalculations[0];
    const profit = Math.round(latestCalc.expectedNetProfit || 0);
    potentialRealizationText = `₹${Math.abs(profit).toLocaleString('en-IN')}`;
    potentialRealizationSubtitle = profit >= 0 ? `Est. Net Profit (${latestCalc.crop})` : `Est. Loss (${latestCalc.crop})`;
  } else if (activeCrops.length > 0) {
    const estimatedValue = activeCrops.reduce((acc, c) => {
      const qty = Number(c.quantity) || 0;
      const unitMultiplier = c.unit === 'tonnes' ? 10 : 1; // convert tonnes to quintals
      const price = Number(c.minAcceptablePrice) || 0;
      return acc + qty * unitMultiplier * price;
    }, 0);
    if (estimatedValue > 0) {
      potentialRealizationText = `₹${Math.round(estimatedValue).toLocaleString('en-IN')}`;
      potentialRealizationSubtitle = `Est. Gross (${activeCrops.length} active lots)`;
    }
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark">
            Welcome, {user?.fullName || 'Farmer'}
          </h1>
          <p className="text-sm text-neutral-muted mt-1">
            Real-time Agmarknet mandi intelligence, active buyer requirements, and ROI tools.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/farmer/profit-calculator"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl bg-brand-light text-brand-primary hover:bg-brand-primary/10 transition-colors"
          >
            <Calculator className="w-4 h-4" />
            Cost & Profit Calculator
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<Package className="w-5 h-5" />}
          label="Active Crop Lots"
          value={activeCrops.length}
          color="primary"
        />
        <KpiCard
          icon={<Users className="w-5 h-5" />}
          label="Buyer Interest"
          value={buyerInterestCount}
          subtitle={activeCrops.length > 0 ? "Matching your crops" : "Active buyer demand"}
          color="emerald"
        />
        <KpiCard
          icon={<Receipt className="w-5 h-5" />}
          label="Pending Offers"
          value={pendingOffers.length}
          color="amber"
        />
        <KpiCard
          icon={<Wallet className="w-5 h-5" />}
          label="Potential Realization"
          value={potentialRealizationText}
          subtitle={potentialRealizationSubtitle}
          color="blue"
        />
      </div>

      {/* My Crop Lots */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">My Crop Lots</h2>
          <Link
            to="/farmer/crops"
            className="text-sm text-brand-primary hover:underline flex items-center gap-1 font-medium"
          >
            View All ({farmerCrops.length}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="card overflow-hidden">
          {farmerCrops.length === 0 ? (
            <div className="p-8 text-center">
              <Package className="w-10 h-10 text-neutral-muted mx-auto mb-2 opacity-50" />
              <p className="text-sm text-brand-dark font-medium">No crop lots posted yet</p>
              <p className="text-xs text-neutral-muted mt-1">Post a crop lot to receive offers from verified buyers.</p>
              <Link
                to="/farmer/crops/add"
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand-primary text-white"
              >
                + Add Crop Lot
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-neutral-muted">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Crop</th>
                    <th className="px-4 py-3 text-left font-medium">Quantity</th>
                    <th className="px-4 py-3 text-left font-medium">Quality</th>
                    <th className="px-4 py-3 text-left font-medium">Location</th>
                    <th className="px-4 py-3 text-left font-medium">Min Price</th>
                    <th className="px-4 py-3 text-left font-medium">Deadline</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {farmerCrops.slice(0, 4).map((crop) => (
                    <tr key={crop._id || crop.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-semibold text-brand-dark">{crop.crop}</td>
                      <td className="px-4 py-3">{crop.quantity} {crop.unit}</td>
                      <td className="px-4 py-3">{crop.quality}</td>
                      <td className="px-4 py-3">{crop.location}</td>
                      <td className="px-4 py-3 font-medium">₹{crop.minAcceptablePrice || '—'}/q</td>
                      <td className="px-4 py-3 text-xs text-neutral-muted">
                        {crop.sellingDeadline ? new Date(crop.sellingDeadline).toLocaleDateString('en-IN') : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={crop.status === 'published' ? 'success' : 'neutral'}>
                          {crop.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Market Intelligence */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="section-title">Latest Mandi Prices ({selectedCommodity})</h2>
            <p className="text-xs text-neutral-muted">Observed Agmarknet market prices across Maharashtra</p>
          </div>
          <Link
            to="/farmer/market-intelligence"
            className="text-sm text-brand-primary hover:underline flex items-center gap-1 font-medium"
          >
            Explore All Markets <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingMarket ? (
          <div className="card p-8 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-sm text-neutral-muted">Loading Agmarknet mandi data...</span>
          </div>
        ) : marketPrices.length === 0 ? (
          <div className="card p-6 text-center text-sm text-neutral-muted">
            No recent mandi observations found for {selectedCommodity}.
            <Link to="/farmer/market-intelligence" className="text-brand-primary font-semibold ml-1">
              Select another crop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {marketPrices.slice(0, 3).map((m, idx) => (
              <div key={idx} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-brand-dark flex items-center gap-1.5">
                      <Store className="w-4 h-4 text-brand-primary" />
                      {m.market}
                    </h3>
                    <p className="text-xs text-neutral-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {m.district || 'Maharashtra'}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium bg-gray-100 text-neutral-muted px-2 py-0.5 rounded">
                    {m.date}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm my-3 p-3 rounded-xl bg-gray-50">
                  <div>
                    <p className="text-xs text-neutral-muted">Modal Price</p>
                    <p className="font-bold text-brand-primary text-base">₹{m.modal || m.modalPrice}/q</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-muted">Min - Max Range</p>
                    <p className="font-semibold text-brand-dark text-xs mt-0.5">₹{m.min || m.minPrice} - ₹{m.max || m.maxPrice}/q</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                  <span className="text-neutral-muted">Variety: {m.variety || 'Common'}</span>
                  <Link
                    to={`/farmer/profit-calculator?crop=${encodeURIComponent(m.commodity || selectedCommodity)}&market=${encodeURIComponent(m.market)}&modalPrice=${m.modal || m.modalPrice || 0}`}
                    className="text-brand-primary font-semibold hover:underline flex items-center gap-0.5"
                  >
                    Calculate Profit <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI & Decision Support Tools */}
      <div>
        <h2 className="section-title mb-4">Farmer Decision Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/farmer/ai-quality" className="group">
            <div className="card p-5 hover:shadow-card-hover transition-all border border-transparent hover:border-brand-primary/20">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-brand-primary flex items-center justify-center mb-3">
                <ScanLine className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-brand-dark text-sm group-hover:text-brand-primary transition-colors">
                AI Crop Quality
              </h3>
              <p className="text-xs text-neutral-muted mt-1">
                Upload crop photo to inspect defect percentage and quality grade.
              </p>
            </div>
          </Link>

          <Link to="/farmer/price-prediction" className="group">
            <div className="card p-5 hover:shadow-card-hover transition-all border border-transparent hover:border-brand-primary/20">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-brand-dark text-sm group-hover:text-brand-primary transition-colors">
                Historical Price Baseline
              </h3>
              <p className="text-xs text-neutral-muted mt-1">
                Agmarknet 7, 14, and 30-day baseline forecasts with volatility bands.
              </p>
            </div>
          </Link>

          <Link to="/farmer/profit-calculator" className="group">
            <div className="card p-5 hover:shadow-card-hover transition-all border border-transparent hover:border-brand-primary/20">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-brand-dark text-sm group-hover:text-brand-primary transition-colors">
                Cost & Profit Calculator
              </h3>
              <p className="text-xs text-neutral-muted mt-1">
                Calculate break-even selling price, ROI scenarios, and best mandi.
              </p>
            </div>
          </Link>

          <Link to="/farmer/demand" className="group">
            <div className="card p-5 hover:shadow-card-hover transition-all border border-transparent hover:border-brand-primary/20">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-brand-dark text-sm group-hover:text-brand-primary transition-colors">
                Buyer Demand Intelligence
              </h3>
              <p className="text-xs text-neutral-muted mt-1">
                View active buyer purchase requirements and target prices on AgriSetu.
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Buyer Activity & Notifications */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Buyer Activity</h2>
            <Link to="/farmer/buyers" className="text-xs text-brand-primary hover:underline font-medium">
              Find All Buyers
            </Link>
          </div>
          {(!activeRequirements || activeRequirements.length === 0) ? (
            <div className="card p-6 text-center text-sm text-neutral-muted">
              No active buyer requirements posted yet. As buyers submit purchase inquiries, they will appear here.
            </div>
          ) : (
            <div className="space-y-3">
              {activeRequirements.slice(0, 4).map((req) => (
                <div key={req._id || req.id} className="card p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-brand-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-brand-dark">
                      <span className="font-semibold">
                        {req.buyer?.businessName || req.buyer?.fullName || 'Registered Buyer'}
                      </span>{' '}
                      is looking for{' '}
                      <span className="font-semibold">{req.quantity} {req.unit}</span> of {req.qualityGrade || ''} {req.crop}.
                    </p>
                    <p className="text-xs text-neutral-muted mt-0.5">
                      Target: ₹{req.targetPrice}/q &middot; {req.deliveryLocation?.district || req.buyer?.district || 'Maharashtra'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Important Notifications</h2>
            <Link to="/farmer/notifications" className="text-xs text-brand-primary hover:underline font-medium">
              View All ({notifications.length})
            </Link>
          </div>
          {farmerNotifs.length === 0 ? (
            <div className="card p-6 text-center text-sm text-neutral-muted">
              No unread notifications right now. You're all caught up!
            </div>
          ) : (
            <div className="space-y-3">
              {farmerNotifs.slice(0, 4).map((n) => (
                <Link
                  key={n.id || n._id}
                  to="/farmer/notifications"
                  className="card p-4 flex items-start gap-3 hover:shadow-card-hover transition-shadow"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                    <Bell className="w-5 h-5 text-brand-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-brand-dark">{n.title}</p>
                    <p className="text-xs text-neutral-muted mt-0.5">{n.message}</p>
                    <p className="text-xs text-neutral-muted/70 mt-1">{n.timestamp}</p>
                  </div>
                  {!n.read && <div className="w-2 h-2 rounded-full bg-brand-primary flex-shrink-0 mt-1" />}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Offers */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Recent Offers</h2>
          <Link
            to="/farmer/offers"
            className="text-sm text-brand-primary hover:underline flex items-center gap-1 font-medium"
          >
            View All ({offers.length}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {offers.length === 0 ? (
          <div className="card p-6 text-center text-sm text-neutral-muted">
            No offers received or sent yet. View active buyer requirements to submit your first offer.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {offers.slice(0, 3).map((offer) => (
              <div key={offer.id || offer._id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-brand-dark">{offer.fromName || 'Buyer'}</span>
                  <Badge
                    variant={
                      offer.status === 'Accepted'
                        ? 'success'
                        : offer.status === 'Pending'
                        ? 'warning'
                        : 'neutral'
                    }
                  >
                    {offer.status}
                  </Badge>
                </div>
                <p className="text-sm text-neutral-muted">
                  {offer.crop} &middot; {offer.quantity} {offer.unit} &middot; ₹{offer.pricePerQuintal}/q
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
