import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { useApp } from '../../context/AppContext';

export default function CreateRequirement() {
  const navigate = useNavigate();
  const { createRequirement, showToast } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    crop: '', variety: '', quantity: '', unit: 'tonnes', quality: 'Grade A',
    location: '', targetPrice: '', requiredBy: '', additionalRequirements: '',
  });

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    if (!form.crop.trim()) {
      showToast('Crop name is required', 'error');
      return false;
    }
    if (!form.quantity || Number(form.quantity) <= 0) {
      showToast('Quantity must be greater than 0', 'error');
      return false;
    }
    if (!form.location.trim()) {
      showToast('Preferred location is required', 'error');
      return false;
    }
    if (!form.targetPrice || Number(form.targetPrice) <= 0) {
      showToast('Target price must be greater than 0', 'error');
      return false;
    }
    if (!form.requiredBy.trim()) {
      showToast('Please specify when the crop is required by', 'error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const res = await createRequirement({
        crop: form.crop.trim(),
        variety: form.variety.trim(),
        quantity: Number(form.quantity),
        unit: form.unit,
        quality: form.quality,
        location: form.location.trim(),
        targetPrice: Number(form.targetPrice),
        requiredBy: form.requiredBy.trim(),
        additionalRequirements: form.additionalRequirements.trim(),
      });

      if (res.success) {
        showToast('Requirement posted successfully!', 'success');
        navigate('/buyer/requirements');
      } else {
        showToast(res.message || 'Failed to post requirement', 'error');
      }
    } catch (err) {
      showToast('Connection to server failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="section-title">Post Requirement</h1>
        <p className="section-subtitle">Let farmers know what you need</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Crop" value={form.crop} onChange={handleChange('crop')} placeholder="e.g. Onion" required />
            <Input label="Variety" value={form.variety} onChange={handleChange('variety')} placeholder="e.g. Red Nashik" />
            <Input label="Quantity Required" type="number" value={form.quantity} onChange={handleChange('quantity')} placeholder="e.g. 10" required />
            <Select label="Unit" value={form.unit} onChange={handleChange('unit')} options={['tonnes', 'quintals', 'kg']} />
            <Select label="Required Quality" value={form.quality} onChange={handleChange('quality')} options={['Grade A', 'Grade B', 'Grade C']} />
            <Input label="Preferred Location" value={form.location} onChange={handleChange('location')} placeholder="e.g. Pune" required />
            <Input label="Target Price (₹/q)" type="number" value={form.targetPrice} onChange={handleChange('targetPrice')} placeholder="e.g. 2400" required />
            <Input label="Required By" value={form.requiredBy} onChange={handleChange('requiredBy')} placeholder="e.g. 3 days" required />
          </div>
          <div>
            <label className="label-field">Additional Requirements</label>
            <textarea
              value={form.additionalRequirements}
              onChange={handleChange('additionalRequirements')}
              rows={3}
              className="input-field resize-none"
              placeholder="Any specific requirements..."
            />
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-brand-light">
            <Badge variant="success">Status: ACTIVE</Badge>
            <span className="text-xs text-brand-deep/70">Your requirement will be visible to farmers.</span>
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => navigate('/buyer/requirements')} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Post Requirement <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
