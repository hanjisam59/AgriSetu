import { useEffect, useState } from 'react';
import { Users, TrendingUp, Target, Activity, Package, ArrowRight, ShieldAlert } from 'lucide-react';
import KpiCard from '../../components/common/KpiCard';
import DemandChart from '../../components/charts/DemandChart';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import OfferModal from '../../components/marketplace/OfferModal';
import { useApp } from '../../context/AppContext';

export default function DemandIntelligence() {
  const { activeRequirements, fetchActiveRequirements, user } = useApp();
  const [offerTarget, setOfferTarget] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    fetchActiveRequirements().finally(() => setIsLoading(false));
  }, [fetchActiveRequirements]);

  const reqList = activeRequirements || [];

  // Calculate real metrics from active requirements
  const uniqueBuyers = new Set(
    reqList.map((r) => r.buyer?._id || r.buyer?.id || r.buyer?.fullName || 'buyer')
  );
  const activeBuyersCount = uniqueBuyers.size;

  const totalDemandTonnes = reqList.reduce((sum, r) => {
    const qty = Number(r.quantity) || 0;
    if (r.unit === 'quintals') return sum + qty / 10;
    if (r.unit === 'kg') return sum + qty / 1000;
    return sum + qty;
  }, 0);

  const pricedReqs = reqList.filter((r) => Number(r.targetPrice) > 0);
  const avgTargetPrice = pricedReqs.length
    ? Math.round(pricedReqs.reduce((sum, r) => sum + Number(r.targetPrice), 0) / pricedReqs.length)
    : 0;

  const demandLevel =
    totalDemandTonnes >= 50
      ? 'High'
      : totalDemandTonnes >= 15
      ? 'Medium'
      : totalDemandTonnes > 0
      ? 'Moderate'
      : 'No Active Posts';

  // Aggregate demand by crop
  const cropAggregation = {};
  reqList.forEach((r) => {
    const crop = r.crop || 'Other';
    const qtyTonnes = r.unit === 'quintals' ? (Number(r.quantity) || 0) / 10 : Number(r.quantity) || 0;
    if (!cropAggregation[crop]) {
      cropAggregation[crop] = { crop, tonnes: 0, buyers: 0, avgPrice: 0, totalPrice: 0, priceCount: 0 };
    }
    cropAggregation[crop].tonnes += qtyTonnes;
    cropAggregation[crop].buyers += 1;
    if (Number(r.targetPrice) > 0) {
      cropAggregation[crop].totalPrice += Number(r.targetPrice);
      cropAggregation[crop].priceCount += 1;
    }
  });

  const cropBreakdown = Object.values(cropAggregation).map((c) => ({
    ...c,
    avgPrice: c.priceCount > 0 ? Math.round(c.totalPrice / c.priceCount) : '—',
  }));

  // Build real trend / timeline points from dates
  const timelineMap = {};
  reqList.forEach((r) => {
    const d = r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : 'Recent';
    const qty = r.unit === 'quintals' ? (Number(r.quantity) || 0) / 10 : Number(r.quantity) || 0;
    if (!timelineMap[d]) {
      timelineMap[d] = { date: d, demand: 0, buyers: 0 };
    }
    timelineMap[d].demand += qty;
    timelineMap[d].buyers += 1;
  });

  const chartData = Object.values(timelineMap);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Buyer Demand Intelligence</h1>
        <p className="section-subtitle">Active verified buyer purchase requirements on AgriSetu</p>
      </div>

      <div className="p-4 rounded-xl bg-emerald-50/70 border border-brand-primary/20 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-brand-primary flex-shrink-0 mt-0.5" />
        <div className="text-sm text-brand-dark">
          <p className="font-semibold">AgriSetu Platform Data Scope</p>
          <p className="text-xs text-neutral-muted mt-0.5">
            This dashboard displays verified purchase requirements actively submitted by registered AgriSetu buyers. It reflects real commercial demand on the platform, not speculative statewide projections.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<Users className="w-5 h-5" />}
          label="Active Buyers"
          value={activeBuyersCount}
          subtitle="On AgriSetu"
          color="primary"
        />
        <KpiCard
          icon={<Activity className="w-5 h-5" />}
          label="Active Demand"
          value={`${totalDemandTonnes.toFixed(1)} t`}
          subtitle="Total requested volume"
          color="emerald"
        />
        <KpiCard
          icon={<Target className="w-5 h-5" />}
          label="Avg Target Price"
          value={avgTargetPrice > 0 ? `₹${avgTargetPrice}/q` : '—'}
          subtitle="Weighted platform average"
          color="blue"
        />
        <KpiCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Platform Demand Level"
          value={demandLevel}
          subtitle={`${reqList.length} total active requirements`}
          color="amber"
        />
      </div>

      {/* Demand Breakdown by Crop */}
      <div className="card p-6">
        <h3 className="text-base font-bold text-brand-dark mb-2">Demand by Crop on AgriSetu</h3>
        <p className="text-xs text-neutral-muted mb-4">Volume and target prices requested by buyers across commodities.</p>

        {cropBreakdown.length === 0 ? (
          <p className="text-sm text-neutral-muted py-4 text-center">
            No active crop requirements currently posted by buyers.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cropBreakdown.map((crop) => (
              <div key={crop.crop} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-brand-dark">{crop.crop}</h4>
                  <Badge variant="success">{crop.buyers} {crop.buyers === 1 ? 'buyer' : 'buyers'}</Badge>
                </div>
                <div className="text-sm space-y-1">
                  <p className="text-xs text-neutral-muted">
                    Total Volume: <span className="font-semibold text-brand-dark">{crop.tonnes.toFixed(1)} tonnes</span>
                  </p>
                  <p className="text-xs text-neutral-muted">
                    Avg Target Price: <span className="font-semibold text-brand-primary">₹{crop.avgPrice}/q</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chart Section */}
      {chartData.length > 1 && (
        <div className="card p-6">
          <h3 className="text-base font-bold text-brand-dark mb-1">Requirement Posting Timeline</h3>
          <p className="text-xs text-neutral-muted mb-4">Daily volume and buyer inquiries submitted to AgriSetu</p>
          <DemandChart data={chartData} />
        </div>
      )}

      {/* Active Buyer Requirements Table */}
      <div>
        <h2 className="section-title mb-4">All Active Buyer Requirements</h2>
        <div className="card overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-sm text-neutral-muted">Loading requirements...</div>
          ) : reqList.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No active requirements"
              message="No buyers have posted purchasing inquiries yet."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-neutral-muted">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Buyer</th>
                    <th className="px-4 py-3 text-left font-medium">Crop</th>
                    <th className="px-4 py-3 text-left font-medium">Quantity</th>
                    <th className="px-4 py-3 text-left font-medium">Quality</th>
                    <th className="px-4 py-3 text-left font-medium">Target Price</th>
                    <th className="px-4 py-3 text-left font-medium">Location</th>
                    <th className="px-4 py-3 text-left font-medium">Required By</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {reqList.map((r) => {
                    const buyerName = r.buyer?.businessName || r.buyer?.fullName || 'Registered Buyer';
                    const location = r.deliveryLocation?.district || r.buyer?.district || 'Maharashtra';
                    const deadline = r.deliveryDeadline
                      ? new Date(r.deliveryDeadline).toLocaleDateString('en-IN')
                      : r.requiredBy || 'Immediate';
                    return (
                      <tr key={r._id || r.id} className="hover:bg-gray-50/50">
                        <td className="px-4 py-3 font-semibold text-brand-dark">{buyerName}</td>
                        <td className="px-4 py-3">{r.crop}</td>
                        <td className="px-4 py-3">{r.quantity} {r.unit}</td>
                        <td className="px-4 py-3">{r.qualityGrade || r.quality || 'Grade A'}</td>
                        <td className="px-4 py-3 font-semibold text-brand-primary">₹{r.targetPrice}/q</td>
                        <td className="px-4 py-3">{location}</td>
                        <td className="px-4 py-3">
                          <Badge variant="warning">{deadline}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              setOfferTarget({
                                name: buyerName,
                                buyerId: r.buyer?._id || r.buyer?.id,
                                crop: r.crop,
                                quantity: r.quantity,
                                unit: r.unit,
                                quality: r.qualityGrade || r.quality,
                                targetPrice: r.targetPrice,
                              })
                            }
                          >
                            Send Offer
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <OfferModal
        isOpen={!!offerTarget}
        onClose={() => setOfferTarget(null)}
        toName={offerTarget?.name}
        toId={offerTarget?.buyerId}
        crop={offerTarget?.crop}
        quantity={offerTarget?.quantity}
        unit={offerTarget?.unit}
        quality={offerTarget?.quality}
        pricePerQuintal={offerTarget?.targetPrice}
        role="farmer"
      />
    </div>
  );
}
