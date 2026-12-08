import { MapPin, TrendingUp, TrendingDown, Truck, Wallet } from 'lucide-react';
import Badge from '../common/Badge';
import { motion } from 'framer-motion';

export default function MarketCard({ market, isBest }) {
  const demandVariant = {
    High: 'success',
    Medium: 'warning',
    Low: 'error',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card card-hover p-5 ${isBest ? 'border-brand-primary border-2' : ''}`}
    >
      {isBest && (
        <div className="absolute -top-3 left-4">
          <Badge variant="success">Best Net Realization</Badge>
        </div>
      )}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-brand-dark">{market.market}</h3>
          <p className="text-xs text-neutral-muted flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3" /> {market.distance} away
          </p>
        </div>
        <Badge variant={demandVariant[market.demand] || 'neutral'}>Demand: {market.demand}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="p-3 rounded-xl bg-gray-50">
          <p className="text-xs text-neutral-muted">Current Price</p>
          <p className="font-bold text-brand-dark text-lg">₹{market.currentPrice}/q</p>
        </div>
        <div className="p-3 rounded-xl bg-gray-50">
          <p className="text-xs text-neutral-muted">Predicted</p>
          <p className="font-bold text-brand-emerald text-lg">₹{market.predictedPrice}/q</p>
        </div>
        <div className="p-3 rounded-xl bg-gray-50">
          <p className="text-xs text-neutral-muted flex items-center gap-1"><Truck className="w-3 h-3" /> Transport</p>
          <p className="font-semibold text-brand-dark">₹{market.transportCost}</p>
        </div>
        <div className="p-3 rounded-xl bg-brand-light">
          <p className="text-xs text-brand-deep/70 flex items-center gap-1"><Wallet className="w-3 h-3" /> Net Realization</p>
          <p className="font-bold text-brand-deep text-lg">₹{market.expectedNetRealization.toLocaleString('en-IN')}</p>
        </div>
      </div>
    </motion.div>
  );
}
