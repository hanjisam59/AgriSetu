import { useState } from 'react';
import { motion } from 'framer-motion';
import { Handshake, Send } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import EmptyState from '../../components/common/EmptyState';
import NegotiationTimeline from '../../components/marketplace/NegotiationTimeline';
import { useApp } from '../../context/AppContext';

export default function BuyerNegotiations() {
  const { offers, addNegotiationMessage, updateOfferStatus, showToast } = useApp();
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [message, setMessage] = useState({ price: '', quantity: '', text: '' });

  const negotiatingOffers = offers.filter((o) => o.status === 'Negotiating' || o.status === 'Pending');

  const handleSend = (e) => {
    e.preventDefault();
    if (!selectedOffer) return;
    addNegotiationMessage(selectedOffer.id, {
      role: 'buyer',
      author: 'ABC Foods',
      message: message.text || `Offering ₹${message.price}/q for ${message.quantity} tonnes`,
      price: Number(message.price) || 0,
      quantity: Number(message.quantity) || 0,
    });
    setMessage({ price: '', quantity: '', text: '' });
    showToast('Message sent.', 'success');
  };

  const handleAccept = (offer) => {
    updateOfferStatus(offer.id, 'Accepted');
    showToast('Offer accepted! Deal confirmed.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Negotiations</h1>
        <p className="section-subtitle">Two-way negotiation with farmers</p>
      </div>

      {negotiatingOffers.length === 0 ? (
        <EmptyState icon={Handshake} title="No active negotiations" message="Negotiations will appear here when offers are exchanged." />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Offer list */}
          <div className="space-y-3">
            {negotiatingOffers.map((o) => (
              <button
                key={o.id}
                onClick={() => setSelectedOffer(o)}
                className={`card p-4 w-full text-left transition-all ${
                  selectedOffer?.id === o.id ? 'border-brand-primary border-2' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-brand-dark">{o.fromRole === 'buyer' ? o.toName : o.fromName}</span>
                  <Badge variant={o.status === 'Pending' ? 'warning' : 'info'}>{o.status}</Badge>
                </div>
                <p className="text-xs text-neutral-muted">{o.crop} &middot; {o.quantity} {o.unit} &middot; ₹{o.pricePerQuintal}/q</p>
              </button>
            ))}
          </div>

          {/* Conversation */}
          <div className="lg:col-span-2">
            {selectedOffer ? (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-brand-dark">{selectedOffer.crop} — {selectedOffer.fromRole === 'buyer' ? selectedOffer.toName : selectedOffer.fromName}</h3>
                    <p className="text-xs text-neutral-muted">{selectedOffer.quantity} {selectedOffer.unit} &middot; ₹{selectedOffer.pricePerQuintal}/q</p>
                  </div>
                  <Badge variant={selectedOffer.status === 'Pending' ? 'warning' : 'info'}>{selectedOffer.status}</Badge>
                </div>

                <div className="mb-6 max-h-[400px] overflow-y-auto">
                  <NegotiationTimeline negotiation={selectedOffer.negotiation || []} status={selectedOffer.status} />
                </div>

                {selectedOffer.status !== 'Accepted' && selectedOffer.status !== 'Rejected' && (
                  <>
                    <form onSubmit={handleSend} className="space-y-3 pt-4 border-t border-gray-100">
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Price (₹/q)" type="number" value={message.price} onChange={(e) => setMessage({ ...message, price: e.target.value })} placeholder="e.g. 2425" />
                        <Input label="Quantity (tonnes)" type="number" value={message.quantity} onChange={(e) => setMessage({ ...message, quantity: e.target.value })} placeholder="e.g. 8" />
                      </div>
                      <div>
                        <label className="label-field">Message</label>
                        <textarea
                          value={message.text}
                          onChange={(e) => setMessage({ ...message, text: e.target.value })}
                          rows={2}
                          className="input-field resize-none"
                          placeholder="Type your message..."
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" onClick={() => handleAccept(selectedOffer)}>Accept Deal</Button>
                        <Button type="submit" variant="primary"><Send className="w-4 h-4" /> Send</Button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            ) : (
              <div className="card p-12 flex items-center justify-center text-center">
                <p className="text-sm text-neutral-muted">Select a negotiation to view the conversation.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
