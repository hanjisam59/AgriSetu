import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  MapPin, BadgeCheck, Package, Target, Clock, Star, Building2,
  ArrowLeft, CheckCircle2, Phone, Mail, Loader2
} from 'lucide-react';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import OfferModal from '../../components/marketplace/OfferModal';
import { useApp } from '../../context/AppContext';
import api from '../../services/api';

export default function BuyerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { transactions, activeRequirements } = useApp();

  const [buyer, setBuyer] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showOffer, setShowOffer] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchBuyerData = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/auth/users/${id}`);
        if (!active) return;
        if (res.data?.success && res.data?.user) {
          setBuyer(res.data.user);
          setRequirements(res.data.activeRequirements || []);
        } else {
          setError('Buyer details could not be found.');
        }
      } catch (err) {
        if (!active) return;
        // Fallback: search in loaded activeRequirements for this buyer
        const fallbackReqs = (activeRequirements || []).filter(
          (r) => String(r.buyer?._id || r.buyer?.id || '') === String(id)
        );
        if (fallbackReqs.length > 0 && fallbackReqs[0].buyer) {
          const b = fallbackReqs[0].buyer;
          setBuyer({
            _id: b._id || id,
            fullName: b.fullName || 'Registered Buyer',
            businessName: b.businessName,
            buyerType: b.buyerType || 'Agri Commodity Buyer',
            businessLocation: b.businessLocation || b.district || 'Maharashtra',
            district: b.district,
            state: b.state || 'Maharashtra',
            rating: b.rating || 4.8,
            isVerified: b.isVerified || false,
          });
          setRequirements(fallbackReqs);
        } else {
          setError('Could not connect to buyer profile.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchBuyerData();
    return () => {
      active = false;
    };
  }, [id, activeRequirements]);

  const buyerName = buyer?.businessName || buyer?.fullName || 'Buyer';
  const buyerTransactions = (transactions || []).filter(
    (t) => String(t.buyerId || '') === String(id) || t.buyerName === buyerName
  );

  if (loading) {
    return (
      <div className="min-h-[350px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-brand-primary animate-spin mx-auto mb-3" />
          <p className="text-sm text-neutral-muted">Loading buyer profile...</p>
        </div>
      </div>
    );
  }

  if (error || !buyer) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => navigate('/farmer/buyers')}
          className="flex items-center gap-2 text-sm text-neutral-muted hover:text-brand-dark"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Buyers
        </button>
        <EmptyState
          icon={Building2}
          title="Buyer not found"
          message={error || 'The requested buyer profile does not exist.'}
          action={
            <Button variant="primary" onClick={() => navigate('/farmer/buyers')}>
              View All Buyers
            </Button>
          }
        />
      </div>
    );
  }

  const handleOpenOfferModal = (req = null) => {
    setSelectedReq(req || requirements[0] || null);
    setShowOffer(true);
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/farmer/buyers')}
        className="flex items-center gap-2 text-sm text-neutral-muted hover:text-brand-dark"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Buyers
      </button>

      {/* Buyer Header */}
      <div className="card p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-light flex items-center justify-center">
              <Building2 className="w-8 h-8 text-brand-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-brand-dark">{buyerName}</h1>
                {buyer.isVerified && <BadgeCheck className="w-5 h-5 text-brand-primary" />}
              </div>
              <p className="text-sm text-neutral-muted">
                {buyer.buyerType || 'Agri Commodity Buyer'} &middot;{' '}
                {buyer.businessLocation || buyer.district || 'Maharashtra'}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-sm font-semibold text-brand-dark">{buyer.rating || 4.8}</span>
                <span className="text-xs text-neutral-muted">
                  &middot; {buyerTransactions.length} completed transactions
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant={buyer.isVerified ? 'success' : 'neutral'}>
              {buyer.isVerified ? 'Verified Buyer' : 'Registered Buyer'}
            </Badge>
          </div>
        </div>
      </div>

      {/* Details & Requirements */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-base font-bold text-brand-dark mb-4">Buyer Information</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-muted">Contact Person</span>
              <span className="font-semibold text-brand-dark">{buyer.fullName || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-muted">Business Location</span>
              <span className="font-semibold text-brand-dark">
                {buyer.businessLocation || buyer.district || 'Maharashtra'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-muted">District / State</span>
              <span className="font-semibold text-brand-dark">
                {buyer.district ? `${buyer.district}, ${buyer.state || 'Maharashtra'}` : buyer.state || 'Maharashtra'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-muted">Buyer Type</span>
              <span className="font-semibold text-brand-dark">{buyer.buyerType || 'Wholesaler / Processor'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-muted">Verification Status</span>
              <Badge variant={buyer.isVerified ? 'success' : 'neutral'}>
                {buyer.isVerified ? 'Verified by AgriSetu' : 'Standard Account'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-brand-dark">Active Requirements</h3>
            <span className="text-xs text-neutral-muted">{requirements.length} posted</span>
          </div>

          {requirements.length === 0 ? (
            <div className="py-6 text-center text-sm text-neutral-muted">
              This buyer currently has no open purchasing requirements.
            </div>
          ) : (
            <div className="space-y-3">
              {requirements.map((r) => (
                <div key={r._id || r.id} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-neutral-muted">Crop</p>
                      <p className="font-semibold text-brand-dark">{r.crop}</p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-muted">Quantity</p>
                      <p className="font-semibold text-brand-dark">{r.quantity} {r.unit}</p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-muted">Quality</p>
                      <p className="font-semibold text-brand-dark">{r.qualityGrade || r.quality || 'Standard'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-muted">Target Price</p>
                      <p className="font-semibold text-brand-primary">₹{r.targetPrice}/q</p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-muted">Delivery Location</p>
                      <p className="font-semibold text-brand-dark">
                        {r.deliveryLocation?.district || buyer.district || 'Maharashtra'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-muted">Required By</p>
                      <p className="font-semibold text-brand-dark">
                        {r.deliveryDeadline
                          ? new Date(r.deliveryDeadline).toLocaleDateString('en-IN')
                          : r.requiredBy || 'Immediate'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-200 flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleOpenOfferModal(r)}
                    >
                      Make Offer for this Requirement
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="card p-6">
        <h3 className="text-base font-bold text-brand-dark mb-4">Transaction History with this Buyer</h3>
        {buyerTransactions.length === 0 ? (
          <p className="text-sm text-neutral-muted py-2">
            No completed transactions with this buyer yet. Start by sending an offer.
          </p>
        ) : (
          <div className="space-y-3">
            {buyerTransactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                <div>
                  <p className="text-sm font-semibold text-brand-dark">ORDER #{t.id} — {t.crop}</p>
                  <p className="text-xs text-neutral-muted">{t.quantity} {t.unit} &middot; ₹{t.pricePerQuintal}/q</p>
                </div>
                <Badge variant={t.status === 'Completed' ? 'success' : 'info'}>{t.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button variant="primary" size="lg" onClick={() => handleOpenOfferModal(null)}>
          Send Direct Offer
        </Button>
      </div>

      <OfferModal
        isOpen={showOffer}
        onClose={() => setShowOffer(false)}
        toName={buyerName}
        toId={buyer._id || buyer.id || id}
        crop={selectedReq?.crop || ''}
        quantity={selectedReq?.quantity || ''}
        unit={selectedReq?.unit || 'tonnes'}
        quality={selectedReq?.qualityGrade || selectedReq?.quality || 'Grade A'}
        pricePerQuintal={selectedReq?.targetPrice || ''}
        role="farmer"
      />
    </div>
  );
}
