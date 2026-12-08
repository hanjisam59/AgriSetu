import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Package, CheckCircle2, IndianRupee, Clock, Warehouse, Loader2 } from 'lucide-react';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import OfferModal from '../../components/marketplace/OfferModal';
import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

export default function BuyerCropDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchCropLotById } = useApp();
  const [showOffer, setShowOffer] = useState(false);
  const [crop, setCrop] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCrop = async () => {
      setIsLoading(true);
      const res = await fetchCropLotById(id);
      if (res.success) {
        setCrop(res.data);
      } else {
        // Fallback or error handling
      }
      setIsLoading(false);
    };
    loadCrop();
  }, [id, fetchCropLotById]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
      </div>
    );
  }

  if (!crop) {
    return (
      <div className="text-center py-12">
        <p className="text-neutral-muted">Crop lot not found.</p>
        <Button variant="ghost" onClick={() => navigate('/buyer/crops')} className="mt-4">
          Back to Crops
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/buyer/crops')} className="flex items-center gap-2 text-sm text-neutral-muted hover:text-brand-dark">
        <ArrowLeft className="w-4 h-4" /> Back to Crops
      </button>

      <div className="card p-6">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-light flex items-center justify-center overflow-hidden">
              {crop.images && crop.images.length > 0 ? (
                <img src={`http://localhost:5000${crop.images[0]}`} className="w-full h-full object-cover" alt="" />
              ) : (
                <Package className="w-8 h-8 text-brand-primary" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold text-brand-dark">{crop.crop}</h1>
              <p className="text-sm text-neutral-muted">{crop.variety} &middot; by {crop.farmer?.fullName || 'Farmer'}</p>
            </div>
          </div>
          <Badge variant={crop.mlAnalysis?.status === 'completed' ? 'success' : 'neutral'}>
            <CheckCircle2 className="w-3 h-3" /> {crop.mlAnalysis?.status === 'completed' ? `Verified ${crop.mlAnalysis.prediction}` : 'Unverified'}
          </Badge>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted">Quantity</p>
            <p className="text-lg font-bold text-brand-dark">{crop.quantity} {crop.unit}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted">Quality</p>
            <p className="text-lg font-bold text-brand-dark">{crop.quality}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</p>
            <p className="text-lg font-bold text-brand-dark">{crop.location}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Calendar className="w-3 h-3" /> Available From</p>
            <p className="text-lg font-bold text-brand-dark">{formatDate(crop.availableFrom)}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Clock className="w-3 h-3" /> Selling Deadline</p>
            <p className="text-lg font-bold text-brand-dark">{formatDate(crop.sellingDeadline)}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Warehouse className="w-3 h-3" /> Storage</p>
            <p className="text-lg font-bold text-brand-dark">{crop.storageAvailable ? 'Available' : 'Not Available'}</p>
          </div>
          <div className="p-4 rounded-xl bg-brand-light">
            <p className="text-xs text-brand-deep/70 flex items-center gap-1"><IndianRupee className="w-3 h-3" /> Indicative Price</p>
            <p className="text-lg font-bold text-brand-deep">₹{crop.indicativePrice}/q</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted">Min Acceptable Price</p>
            <p className="text-lg font-bold text-brand-dark">₹{crop.minAcceptablePrice}/q</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted">Max Waiting Period</p>
            <p className="text-lg font-bold text-brand-dark">{crop.maxWaitingPeriod}</p>
          </div>
        </div>

        {crop.images && crop.images.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-bold text-brand-dark mb-2 uppercase tracking-wider">Crop Images</h3>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {crop.images.map((img, i) => (
                <img key={i} src={`http://localhost:5000${img}`} className="w-32 h-32 object-cover rounded-xl border border-gray-100 flex-shrink-0" alt="" />
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 p-4 rounded-xl bg-gray-50">
          <h3 className="text-sm font-bold text-brand-dark mb-2">Additional Information</h3>
          <p className="text-sm text-neutral-muted">
            This crop lot is listed by {crop.farmer?.fullName || 'Farmer'} from {crop.location}. The farmer has set a selling deadline of {formatDate(crop.sellingDeadline)} and a minimum acceptable price of ₹{crop.minAcceptablePrice}/q. Storage is {crop.storageAvailable ? 'available' : 'not available'} with a maximum waiting period of {crop.maxWaitingPeriod}.
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <Button variant="primary" size="lg" onClick={() => setShowOffer(true)}>
          Make Purchase Offer
        </Button>
      </div>

      <OfferModal
        isOpen={showOffer}
        onClose={() => setShowOffer(false)}
        toName={crop.farmer?.fullName || crop.farmerName || 'Farmer'}
        toId={crop.farmer?._id || crop.farmerId}
        cropLotId={crop._id}
        crop={crop.crop}
        quantity={crop.quantity}
        unit={crop.unit}
        quality={crop.quality}
        pricePerQuintal={crop.indicativePrice}
        role="buyer"
      />
    </div>
  );
}
