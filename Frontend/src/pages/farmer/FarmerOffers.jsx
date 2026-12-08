import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import FarmerOfferCard from '../../components/farmer/FarmerOfferCard';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import NegotiationTimeline from '../../components/marketplace/NegotiationTimeline';
import Badge from '../../components/common/Badge';
import { useApp } from '../../context/AppContext';
import { Receipt, ArrowRight, ArrowLeft, Check, AlertCircle } from 'lucide-react';

const tabs = ['All', 'Received', 'Sent', 'Negotiating', 'Accepted', 'Rejected', 'Completed'];

export default function FarmerOffers() {
  const { offers, fetchMyOffers, updateOfferStatus, addNegotiationMessage, showToast, user } = useApp();
  const [tab, setTab] = useState('All');
  const [viewOffer, setViewOffer] = useState(null);
  const [counterOffer, setCounterOffer] = useState(null);
  const [counterForm, setCounterForm] = useState({ price: '', quantity: '', message: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    fetchMyOffers().then((res) => {
      if (!active) return;
      if (!res.success) setError(res.message || 'Failed to load offers');
      setIsLoading(false);
    });
    return () => { active = false; };
  }, [fetchMyOffers]);

  // Compare ids as strings: offers come back from MongoDB, so a recipient id
  // may arrive as a populated object, a raw ObjectId or a plain string.
  const currentUserId = String(user?._id || user?.id || '');
  const farmerOffers = offers
    .filter((o) => {
      if (!currentUserId) return false;
      return String(o.toId || '') === currentUserId || String(o.fromId || '') === currentUserId;
    })
    .map((o) => ({
      ...o,
      direction: String(o.fromId || '') === currentUserId ? 'sent' : 'received',
    }));

  const filtered = farmerOffers.filter((o) => {
    if (tab === 'All') return true;
    if (tab === 'Received') return o.direction === 'received';
    if (tab === 'Sent') return o.direction === 'sent';
    return o.status === tab;
  });

  const handleAccept = async (offer) => {
    const res = await updateOfferStatus(offer.id, 'Accepted');
    if (res.success) {
      showToast('Offer accepted! Deal confirmed.', 'success');
    } else {
      showToast(res.message || 'Failed to accept offer.', 'error');
    }
  };

  const handleReject = async (offer) => {
    const res = await updateOfferStatus(offer.id, 'Rejected');
    if (res.success) {
      showToast('Offer rejected.', 'info');
    } else {
      showToast(res.message || 'Failed to reject offer.', 'error');
    }
  };

  const handleCounter = (offer) => {
    setCounterOffer(offer);
    setCounterForm({ price: String(offer.pricePerQuintal), quantity: String(offer.quantity), message: '' });
  };

  const submitCounter = async (e) => {
    e.preventDefault();
    const res = await addNegotiationMessage(counterOffer.id, {
      message: counterForm.message || `Counter: ₹${counterForm.price}/q for ${counterForm.quantity} tonnes`,
      price: Number(counterForm.price),
      quantity: Number(counterForm.quantity),
    });
    if (res.success) {
      showToast('Counter offer sent.', 'success');
      setCounterOffer(null);
    } else {
      showToast(res.message || 'Failed to send counter offer.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">My Offers</h1>
        <p className="section-subtitle">Manage offers received from and sent to buyers</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              tab === t ? 'bg-brand-primary text-white' : 'bg-white text-neutral-muted hover:bg-gray-50 border border-gray-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertCircle} title="Couldn't load offers" message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Receipt} title="No offers found" message="Offers will appear here when buyers send them or you send to buyers." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((offer) => (
            <FarmerOfferCard
              key={offer.id}
              offer={offer}
              onAccept={handleAccept}
              onReject={handleReject}
              onCounter={handleCounter}
              onView={setViewOffer}
            />
          ))}
        </div>
      )}

      {/* View Details Modal */}
      <Modal isOpen={!!viewOffer} onClose={() => setViewOffer(null)} title="Offer Details" size="lg">
        {viewOffer && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">From</p>
                <p className="font-semibold text-brand-dark">{viewOffer.fromName}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">To</p>
                <p className="font-semibold text-brand-dark">{viewOffer.toName}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">Crop</p>
                <p className="font-semibold text-brand-dark">{viewOffer.crop}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">Quantity</p>
                <p className="font-semibold text-brand-dark">{viewOffer.quantity} {viewOffer.unit}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">Price</p>
                <p className="font-semibold text-brand-dark">₹{viewOffer.pricePerQuintal}/q</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">Total Value</p>
                <p className="font-semibold text-brand-dark">₹{viewOffer.totalValue.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">Delivery Date</p>
                <p className="font-semibold text-brand-dark">{viewOffer.deliveryDate}</p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">Delivery Location</p>
                <p className="font-semibold text-brand-dark">{viewOffer.deliveryLocation}</p>
              </div>
            </div>
            {viewOffer.message && (
              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted mb-1">Message</p>
                <p className="text-sm text-brand-dark">{viewOffer.message}</p>
              </div>
            )}
            {viewOffer.negotiation?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-brand-dark mb-3">Negotiation Timeline</h4>
                <NegotiationTimeline negotiation={viewOffer.negotiation} status={viewOffer.status} />
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Counter Offer Modal */}
      <Modal isOpen={!!counterOffer} onClose={() => setCounterOffer(null)} title="Counter Offer" size="md">
        {counterOffer && (
          <form onSubmit={submitCounter} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Price per Quintal (₹)" type="number" value={counterForm.price} onChange={(e) => setCounterForm({ ...counterForm, price: e.target.value })} />
              <Input label="Quantity (tonnes)" type="number" value={counterForm.quantity} onChange={(e) => setCounterForm({ ...counterForm, quantity: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Message</label>
              <textarea
                value={counterForm.message}
                onChange={(e) => setCounterForm({ ...counterForm, message: e.target.value })}
                rows={3}
                className="input-field resize-none"
                placeholder="Add your message..."
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setCounterOffer(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Send Counter Offer</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
