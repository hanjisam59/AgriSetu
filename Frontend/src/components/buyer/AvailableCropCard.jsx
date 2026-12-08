import { MapPin, Package, Calendar, CheckCircle2, IndianRupee } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { motion } from 'framer-motion';

export default function AvailableCropCard({ crop, onView, onMakeOffer }) {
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
      <div className="flex items-start justify-between mb-4">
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
            <p className="text-xs text-neutral-muted">
              {crop.variety} &middot; by {crop.farmer?.fullName || 'Farmer'}
            </p>
          </div>
        </div>
        <Badge variant={crop.mlAnalysis?.status === 'completed' ? 'success' : 'neutral'}>
          <CheckCircle2 className="w-3 h-3" /> {crop.mlAnalysis?.status === 'completed' ? `Verified ${crop.mlAnalysis.prediction}` : 'Unverified'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div>
          <p className="text-xs text-neutral-muted">Available</p>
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
          <p className="text-xs text-neutral-muted flex items-center gap-1"><Calendar className="w-3 h-3" /> Available</p>
          <p className="font-semibold text-brand-dark">{formatDate(crop.availableFrom)}</p>
        </div>
        <div className="col-span-2 p-3 rounded-xl bg-brand-light">
          <p className="text-xs text-brand-deep/70 flex items-center gap-1"><IndianRupee className="w-3 h-3" /> Indicative Price</p>
          <p className="font-bold text-brand-deep text-lg">₹{crop.indicativePrice}/q</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => onView?.(crop)} className="flex-1">View Details</Button>
        <Button variant="primary" size="sm" onClick={() => onMakeOffer?.(crop)} className="flex-1">Make Offer</Button>
      </div>
    </motion.div>
  );
}
