import { ArrowRight, ArrowLeft, Check } from 'lucide-react';
import Badge from '../common/Badge';
import { motion } from 'framer-motion';

export default function FarmerOfferCard({ offer, onAccept, onReject, onCounter, onView }) {
  const statusVariant = {
    Pending: 'warning',
    Negotiating: 'warning',
    Accepted: 'success',
    Rejected: 'error',
    Completed: 'success',
    Expired: 'neutral',
  };

  const isReceived = offer.direction === 'received';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card card-hover p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isReceived ? 'bg-brand-light' : 'bg-amber-50'}`}>
            {isReceived ? <ArrowRight className="w-5 h-5 text-brand-primary" /> : <ArrowLeft className="w-5 h-5 text-amber-600" />}
          </div>
          <div>
            <h3 className="text-sm font-bold text-brand-dark">{offer.fromName}</h3>
            <p className="text-xs text-neutral-muted">{isReceived ? 'Received offer' : 'Sent offer'} &middot; {offer.date}</p>
          </div>
        </div>
        <Badge variant={statusVariant[offer.status] || 'neutral'}>{offer.status}</Badge>
      </div>

      <div className="grid grid-cols-3 gap-3 text-sm mb-4">
        <div>
          <p className="text-xs text-neutral-muted">Crop</p>
          <p className="font-semibold text-brand-dark">{offer.crop}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted">Quantity</p>
          <p className="font-semibold text-brand-dark">{offer.quantity} {offer.unit}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted">Price</p>
          <p className="font-semibold text-brand-dark">₹{offer.pricePerQuintal}/q</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => onView?.(offer)} className="btn-ghost text-xs px-3 py-1.5">View Details</button>
        {isReceived && offer.status === 'Pending' && (
          <>
            <button onClick={() => onAccept?.(offer)} className="btn-primary text-xs px-3 py-1.5">
              <Check className="w-3.5 h-3.5" /> Accept
            </button>
            <button onClick={() => onCounter?.(offer)} className="btn-outline text-xs px-3 py-1.5">Counter</button>
            <button onClick={() => onReject?.(offer)} className="btn-ghost text-xs px-3 py-1.5 text-status-error">Reject</button>
          </>
        )}
        {offer.status === 'Negotiating' && (
          <button onClick={() => onCounter?.(offer)} className="btn-outline text-xs px-3 py-1.5">Counter Offer</button>
        )}
      </div>
    </motion.div>
  );
}
