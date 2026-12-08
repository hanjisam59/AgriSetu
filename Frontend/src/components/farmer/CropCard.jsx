import { MapPin, Calendar, Package, TrendingUp, MoreVertical } from 'lucide-react';
import Badge from '../common/Badge';
import { motion } from 'framer-motion';

export default function CropCard({ crop, onView, onEdit, onDelete, onMarkSold }) {
  const statusVariant = {
    published: 'success',
    closed: 'neutral',
    draft: 'warning',
    Available: 'success', // Keep for compatibility
    Sold: 'neutral',
    Pending: 'warning',
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card card-hover p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-brand-light flex items-center justify-center overflow-hidden">
            {crop.images && crop.images.length > 0 ? (
              <img 
                src={`http://localhost:5000${crop.images[0]}`} 
                alt={crop.crop} 
                className="w-full h-full object-cover"
              />
            ) : (
              <Package className="w-6 h-6 text-brand-primary" />
            )}
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-dark">{crop.crop}</h3>
            <p className="text-xs text-neutral-muted">{crop.variety}</p>
          </div>
        </div>
        <Badge variant={statusVariant[crop.status] || 'neutral'}>
          {crop.status.charAt(0).toUpperCase() + crop.status.slice(1)}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div>
          <p className="text-xs text-neutral-muted">Quantity</p>
          <p className="font-semibold text-brand-dark">{crop.quantity} {crop.unit}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted">Quality</p>
          <p className="font-semibold text-brand-dark">{crop.quality}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</p>
          <p className="font-semibold text-brand-dark">{crop.location}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-muted flex items-center gap-1"><Calendar className="w-3 h-3" /> Deadline</p>
          <p className="font-semibold text-brand-dark">{formatDate(crop.sellingDeadline)}</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => onView?.(crop)} className="btn-secondary text-xs px-3 py-1.5">View</button>
        <button onClick={() => onEdit?.(crop)} className="btn-ghost text-xs px-3 py-1.5">Edit</button>
        {(crop.status === 'published' || crop.status === 'Available') && (
          <button onClick={() => onMarkSold?.(crop)} className="btn-ghost text-xs px-3 py-1.5 text-brand-primary">
            Mark Sold
          </button>
        )}
        <button onClick={() => onDelete?.(crop)} className="btn-ghost text-xs px-3 py-1.5 text-status-error">
          Delete
        </button>
      </div>
    </motion.div>
  );
}
