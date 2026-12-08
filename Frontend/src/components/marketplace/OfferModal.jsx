import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import { IndianRupee, MessageSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';

// Quintals are the billing unit for pricePerQuintal: 1 tonne = 10, 1 kg = 0.01.
const toQuintals = (quantity, unit) => {
  const value = Number(quantity) || 0;
  if (unit === 'kg') return value / 100;
  if (unit === 'tonnes') return value * 10;
  return value;
};

export default function OfferModal({ isOpen, onClose, toName, toId, cropLotId, crop, quantity, quality, pricePerQuintal, unit = 'tonnes', role }) {
  const { showToast, createOffer } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    crop: crop || '',
    availableQuantity: quantity || '',
    offeredQuantity: quantity || '',
    quality: quality || 'Grade A',
    pricePerQuintal: pricePerQuintal || '',
    deliveryDate: '',
    deliveryLocation: '',
    message: '',
  });

  // Reset form when modal opens with new data
  useEffect(() => {
    if (isOpen) {
      setForm({
        crop: crop || '',
        availableQuantity: quantity || '',
        offeredQuantity: quantity || '',
        quality: quality || 'Grade A',
        pricePerQuintal: pricePerQuintal || '',
        deliveryDate: '',
        deliveryLocation: '',
        message: '',
      });
    }
  }, [isOpen, crop, quantity, quality, pricePerQuintal]);

  // Total value is billed per quintal, so the entered quantity is converted
  // from the listing's unit (tonnes / quintals / kg) before multiplying.
  const totalValue = toQuintals(form.offeredQuantity, unit) * (Number(form.pricePerQuintal) || 0);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const result = await createOffer({
      cropLotId,
      toId,
      crop: form.crop,
      quality: form.quality,
      quantity: Number(form.offeredQuantity),
      unit,
      pricePerQuintal: Number(form.pricePerQuintal),
      deliveryDate: form.deliveryDate,
      deliveryLocation: form.deliveryLocation,
      message: form.message,
    });

    setIsSubmitting(false);

    if (!result.success) {
      showToast(result.message || 'Failed to send offer.', 'error');
      return;
    }

    showToast('Offer sent successfully.', 'success');
    onClose();
    setForm({ crop: '', availableQuantity: '', offeredQuantity: '', quality: 'Grade A', pricePerQuintal: '', deliveryDate: '', deliveryLocation: '', message: '' });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={role === 'buyer' ? "Send Offer to Farmer" : "Send Offer to Buyer"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input 
            label="Crop" 
            value={form.crop} 
            onChange={handleChange('crop')} 
            placeholder="e.g. Onion" 
            readOnly={role === 'buyer'}
            required 
          />
          <Input 
            label={`Available Quantity (${unit})`} 
            type="number" 
            value={form.availableQuantity} 
            onChange={handleChange('availableQuantity')} 
            readOnly={role === 'buyer'}
            required 
          />
          <Input 
            label={`Offered Quantity (${unit})`} 
            type="number" 
            value={form.offeredQuantity} 
            onChange={handleChange('offeredQuantity')} 
            max={form.availableQuantity}
            required 
          />
          {role === 'buyer' ? (
            <Input 
              label="Quality" 
              value={form.quality} 
              readOnly 
            />
          ) : (
            <Select
              label="Quality"
              value={form.quality}
              onChange={handleChange('quality')}
              options={['Grade A', 'Grade B', 'Grade C']}
            />
          )}
          <Input label="Price per Quintal (₹)" type="number" icon={IndianRupee} value={form.pricePerQuintal} onChange={handleChange('pricePerQuintal')} required />
          <div>
            <label className="label-field">Total Value</label>
            <div className="input-field bg-gray-50 font-bold text-brand-primary">
              ₹{totalValue.toLocaleString('en-IN')}
            </div>
          </div>
          <Input label="Delivery Date" type="date" value={form.deliveryDate} onChange={handleChange('deliveryDate')} required />
          <Input label="Delivery Location" value={form.deliveryLocation} onChange={handleChange('deliveryLocation')} placeholder="e.g. Pune" required />
        </div>
        <div>
          <label className="label-field">Message</label>
          <textarea
            value={form.message}
            onChange={handleChange('message')}
            rows={3}
            className="input-field resize-none"
            placeholder={role === 'buyer' ? "Add a message to the farmer..." : "Add a message to the buyer..."}
          />
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            <MessageSquare className="w-4 h-4" /> {isSubmitting ? 'Sending...' : 'Send Offer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
