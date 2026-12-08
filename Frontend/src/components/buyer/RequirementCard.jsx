import { MapPin, Target, Clock, Package } from 'lucide-react';
import Badge from '../common/Badge';
import { motion } from 'framer-motion';

export default function RequirementCard({ requirement, onView, onCancel }) {
  const statusVariant = {
    Active: 'success',
    Fulfilled: 'neutral',
    Expired: 'error',
    ACTIVE: 'success',
    FULFILLED: 'neutral',
    CANCELLED: 'error',
  };
  const statusLabel = (requirement.status || '').toUpperCase();
  const isActive = statusLabel === 'ACTIVE';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card card-hover p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-brand-light flex items-center justify-center">
            <Package className="w-6 h-6 text-brand-primary" />
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-dark">{requirement.crop}</h3>
            <p className="text-xs text-neutral-muted">{requirement.variety || 'Standard'}</p>
          </div>
        </div>
        <Badge variant={statusVariant[requirement.status] || 'neutral'}>{requirement.status}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div>
          <p className="text-xs text-neutral-muted">Quantity</p>
          <p className="font-semibold text-brand-dark">{requirement.quantity} {requirement.unit || 'tonnes'}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted">Quality</p>
          <p className="font-semibold text-brand-dark">{requirement.quality}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><Target className="w-3 h-3" /> Target Price</p>
          <p className="font-semibold text-brand-dark">₹{requirement.targetPrice}/q</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</p>
          <p className="font-semibold text-brand-dark">{requirement.location}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><Clock className="w-3 h-3" /> Required By</p>
          <p className="font-semibold text-brand-dark">{requirement.requiredBy}</p>
        </div>
      </div>

      {(onView || (onCancel && isActive)) && (
        <div className="flex gap-2">
          {onView && (
            <button onClick={() => onView(requirement)} className="btn-ghost text-xs flex-1">View Details</button>
          )}
          {onCancel && isActive && (
            <button onClick={() => onCancel(requirement)} className="btn-ghost text-xs flex-1 text-status-error">
              Cancel
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
