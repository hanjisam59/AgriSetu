import { MapPin, Package, BadgeCheck, Clock, Target } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { motion } from 'framer-motion';

export default function BuyerCard({ buyer, onView, onSendOffer }) {
  const hasMatchScore = typeof buyer.suitability === 'number';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card card-hover p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
            <Package className="w-6 h-6 text-brand-primary" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-bold text-brand-dark">{buyer.name || 'Verified Buyer'}</h3>
              {buyer.isVerified && <BadgeCheck className="w-4 h-4 text-brand-primary" />}
            </div>
            <p className="text-xs text-neutral-muted">
              {buyer.buyerType || buyer.type || 'Buyer'} &middot; {buyer.location || 'Maharashtra'}
            </p>
          </div>
        </div>
        <div className="text-right">
          {hasMatchScore ? (
            <>
              <div className="text-2xl font-bold text-brand-primary">{buyer.suitability}%</div>
              <p className="text-xs text-neutral-muted">Lot Match</p>
            </>
          ) : (
            <div className="text-right">
              <span className="inline-block px-2 py-0.5 rounded bg-gray-100 text-neutral-muted text-xs font-semibold">
                Direct
              </span>
              <p className="text-[11px] text-neutral-muted mt-0.5">Open Demand</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div>
          <p className="text-xs text-neutral-muted">Crop</p>
          <p className="font-semibold text-brand-dark">{buyer.crop || '—'}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted">Quantity</p>
          <p className="font-semibold text-brand-dark">{buyer.quantity ? `${buyer.quantity} ${buyer.unit || 'tonnes'}` : '—'}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted">Quality</p>
          <p className="font-semibold text-brand-dark">{buyer.quality || 'Grade A'}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><Target className="w-3 h-3" /> Target Price</p>
          <p className="font-semibold text-brand-primary">{buyer.targetPrice ? `₹${buyer.targetPrice}/q` : 'Negotiable'}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</p>
          <p className="font-semibold text-brand-dark truncate">{buyer.location || 'Maharashtra'}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><Clock className="w-3 h-3" /> Required By</p>
          <p className="font-semibold text-brand-dark">{buyer.requiredBy || 'Immediate'}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => onView?.(buyer)} className="flex-1">
          View Buyer
        </Button>
        <Button variant="primary" size="sm" onClick={() => onSendOffer?.(buyer)} className="flex-1">
          Send Offer
        </Button>
      </div>
    </motion.div>
  );
}
