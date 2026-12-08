import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Loader2, MapPin, Calendar, Package, Clock, Database, ClipboardCheck } from 'lucide-react';
import CropCard from '../../components/farmer/CropCard';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import { useApp } from '../../context/AppContext';

export default function FarmerCrops() {
  const navigate = useNavigate();
  const { cropLots, fetchMyCropLots, deleteCropLot, markCropSold } = useApp();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadCrops = async () => {
      setIsLoading(true);
      setError('');
      const res = await fetchMyCropLots();
      if (!active) return;
      if (!res?.success) {
        setError(res?.message || 'Could not load your crops. Please try again.');
      }
      setIsLoading(false);
    };
    loadCrops();
    return () => {
      active = false;
    };
  }, [fetchMyCropLots]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const filteredCrops = cropLots.filter((c) => c.status !== 'closed');

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin mx-auto mb-4" />
          <p className="text-brand-dark font-medium">Fetching your crops...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">My Crops</h1>
          <p className="section-subtitle">Manage your posted crop lots</p>
        </div>
        <Button to="/farmer/crops/add" variant="primary">
          <Plus className="w-4 h-4" /> Add Crop
        </Button>
      </div>

      {error ? (
        <EmptyState
          icon={Database}
          title="Could not load crops"
          message={error}
          action={<Button variant="primary" onClick={() => window.location.reload()}>Retry</Button>}
        />
      ) : filteredCrops.length === 0 ? (
        <EmptyState
          icon={Plus}
          title="No crops added yet"
          message="Add your first crop lot to start finding buyers."
          action={<Button to="/farmer/crops/add" variant="primary"><Plus className="w-4 h-4" /> Add Crop</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCrops.map((crop) => (
            <CropCard
              key={crop._id}
              crop={crop}
              onView={(c) => setViewTarget(c)}
              onEdit={(c) => navigate(`/farmer/crops/add?edit=${c._id}`)}
              onDelete={(c) => setDeleteTarget(c)}
              onMarkSold={(c) => markCropSold(c._id)}
            />
          ))}
        </div>
      )}

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewTarget}
        onClose={() => setViewTarget(null)}
        title="Crop Lot Details"
        size="lg"
      >
        {viewTarget && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-brand-light flex items-center justify-center overflow-hidden">
                  {viewTarget.images?.length > 0 ? (
                    <img src={`http://localhost:5000${viewTarget.images[0]}`} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <Package className="w-8 h-8 text-brand-primary" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-brand-dark">{viewTarget.crop}</h2>
                  <p className="text-sm text-neutral-muted">{viewTarget.variety}</p>
                </div>
              </div>
              <Badge variant={viewTarget.status === 'published' ? 'success' : 'warning'}>
                {(viewTarget.status || 'draft').toUpperCase()}
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xs text-neutral-muted flex items-center gap-1 mb-1"><Database className="w-3 h-3" /> Quantity</p>
                <p className="font-bold text-brand-dark">{viewTarget.quantity} {viewTarget.unit}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xs text-neutral-muted flex items-center gap-1 mb-1"><ClipboardCheck className="w-3 h-3" /> Quality</p>
                <p className="font-bold text-brand-dark">{viewTarget.quality}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xs text-neutral-muted flex items-center gap-1 mb-1"><MapPin className="w-3 h-3" /> Location</p>
                <p className="font-bold text-brand-dark">{viewTarget.location}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xs text-neutral-muted flex items-center gap-1 mb-1"><Calendar className="w-3 h-3" /> Deadline</p>
                <p className="font-bold text-brand-dark">{formatDate(viewTarget.sellingDeadline)}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider">Pricing</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-muted">Min Acceptable</span>
                    <span className="font-bold text-brand-dark">₹{viewTarget.minAcceptablePrice}/q</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-muted">Indicative Price</span>
                    <span className="font-bold text-brand-primary">₹{viewTarget.indicativePrice}/q</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider">Availability</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-muted">Available From</span>
                    <span className="font-bold text-brand-dark">{formatDate(viewTarget.availableFrom)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-muted">Storage</span>
                    <span className="font-bold text-brand-dark">{viewTarget.storageAvailable ? 'Yes' : 'No'}</span>
                  </div>
                </div>
              </div>
            </div>

            {viewTarget.mlAnalysis?.status === 'completed' && (
              <div className="p-4 rounded-xl bg-brand-light/20 border border-brand-light">
                <h3 className="text-sm font-bold text-brand-dark mb-2">AI Quality Analysis</h3>
                <div className="flex items-center gap-4">
                  <div className="px-3 py-1 bg-white rounded-lg border border-brand-light font-bold text-brand-primary">
                    Grade {viewTarget.mlAnalysis.prediction}
                  </div>
                  <div className="text-xs text-neutral-muted">
                    Confidence: {(viewTarget.mlAnalysis.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            )}

            {viewTarget.images?.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider">Crop Images</h3>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {viewTarget.images.map((img, i) => (
                    <img key={i} src={`http://localhost:5000${img}`} className="w-24 h-24 object-cover rounded-xl border border-gray-100 flex-shrink-0" alt="" />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteCropLot(deleteTarget._id)}
        title="Delete Crop Lot"
        message={`Are you sure you want to delete ${deleteTarget?.crop}? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
