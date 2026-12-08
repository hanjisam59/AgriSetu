import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ChevronRight, Package, Calendar, Image, ClipboardCheck, Loader2, X, AlertCircle } from 'lucide-react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { useApp } from '../../context/AppContext';

const steps = [
  { num: 1, title: 'Crop Information', icon: Package },
  { num: 2, title: 'Selling Constraints', icon: Calendar },
  { num: 3, title: 'Crop Images', icon: Image },
  { num: 4, title: 'Review', icon: ClipboardCheck },
];

const API_URL = 'http://localhost:5000';

export default function AddCrop() {
  const navigate = useNavigate();
  const location = useLocation();
  const { createCropLotDraft, updateCropLotDraft, uploadCropLotImages, publishCropLot, showToast, fetchCropLotById } = useApp();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftId, setDraftId] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [form, setForm] = useState({
    crop: '', variety: '', quantity: '', unit: 'tonnes', quality: 'Grade A', location: '',
    availableFrom: '', sellingDeadline: '', storageAvailable: false, maxWaitingPeriod: '',
    minAcceptablePrice: '', indicativePrice: '',
  });

  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [mlResult, setMlResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef(null);

  // Handle Edit Mode
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const editId = params.get('edit');
    if (editId) {
      setIsEditMode(true);
      setDraftId(editId);
      const loadData = async () => {
        setIsSubmitting(true);
        const res = await fetchCropLotById(editId);
        if (res.success) {
          const data = res.data;
          setForm({
            crop: data.crop || '',
            variety: data.variety || '',
            quantity: data.quantity || '',
            unit: data.unit || 'tonnes',
            quality: data.quality || 'Grade A',
            location: data.location || '',
            availableFrom: data.availableFrom ? data.availableFrom.split('T')[0] : '',
            sellingDeadline: data.sellingDeadline ? data.sellingDeadline.split('T')[0] : '',
            storageAvailable: data.storageAvailable || false,
            maxWaitingPeriod: data.maxWaitingPeriod || '',
            minAcceptablePrice: data.minAcceptablePrice || '',
            indicativePrice: data.indicativePrice || '',
          });
          setImages(data.images || []);
          setMlResult(data.mlAnalysis || null);
        } else {
          showToast('Failed to load crop data', 'error');
          navigate('/farmer/crops');
        }
        setIsSubmitting(false);
      };
      loadData();
    }
  }, [location.search, fetchCropLotById, navigate, showToast]);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [field]: value });
  };

  const validateStep = () => {
    if (step === 1) {
      if (!form.crop || !form.quantity || !form.location) {
        showToast('Please fill all required fields', 'error');
        return false;
      }
      if (Number(form.quantity) <= 0) {
        showToast('Quantity must be greater than 0', 'error');
        return false;
      }
    }
    if (step === 2) {
      if (!form.availableFrom || !form.sellingDeadline || !form.minAcceptablePrice) {
        showToast('Please fill all required fields', 'error');
        return false;
      }
      if (new Date(form.sellingDeadline) < new Date(form.availableFrom)) {
        showToast('Selling deadline cannot be before availability date', 'error');
        return false;
      }
    }
    return true;
  };

  const next = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    try {
      let res;
      if (!draftId) {
        res = await createCropLotDraft(form);
        if (res.success) setDraftId(res.data._id);
      } else {
        res = await updateCropLotDraft(draftId, form);
      }

      if (res.success) {
        setStep((s) => Math.min(s + 1, 4));
      } else {
        showToast(res.message || 'Failed to save progress', 'error');
      }
    } catch (err) {
      showToast('Connection error', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const prev = () => setStep((s) => Math.max(s - 1, 1));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024;
      if (!isValidType) showToast(`${file.name} is not a valid image type`, 'error');
      if (!isValidSize) showToast(`${file.name} exceeds 5MB limit`, 'error');
      return isValidType && isValidSize;
    });

    if (validFiles.length === 0) return;

    setIsAnalyzing(true);
    try {
      const res = await uploadCropLotImages(draftId, validFiles);
      if (res.success) {
        setImages(res.data.images);
        setMlResult(res.data.mlAnalysis);
        showToast('Images uploaded and analysis started', 'success');
      } else {
        showToast(res.message || 'Upload failed', 'error');
      }
    } catch (err) {
      showToast('Upload error', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const removeImage = (index) => {
    // This would ideally call a delete API, but for now we'll just update local state
    // and the next updateCropLotDraft will sync it if we wanted, but let's keep it simple.
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  // Poll for ML results if pending
  useEffect(() => {
    let interval;
    if (draftId && mlResult?.status === 'pending') {
      interval = setInterval(async () => {
        const res = await fetchCropLotById(draftId);
        if (res.success && res.data.mlAnalysis.status !== 'pending') {
          setMlResult(res.data.mlAnalysis);
          setForm(prev => ({ ...prev, quality: res.data.quality }));
          clearInterval(interval);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [draftId, mlResult, fetchCropLotById]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const res = await publishCropLot(draftId);
      if (res.success) {
        showToast('Crop lot published successfully!', 'success');
        navigate('/farmer/crops');
      } else {
        showToast(res.message || 'Failed to publish', 'error');
      }
    } catch (err) {
      showToast('Connection error', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="section-title">{isEditMode ? 'Edit Crop Lot' : 'Add Crop Lot'}</h1>
        <p className="section-subtitle">
          {isEditMode ? 'Update your crop lot details for buyers' : 'List your harvested crop for buyers to discover'}
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-between mb-6">
        {steps.map((s, i) => {
          const Icon = s.icon;
          const isActive = step === s.num;
          const isDone = step > s.num;
          return (
            <div key={s.num} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  isDone ? 'bg-brand-primary text-white' : isActive ? 'bg-brand-light text-brand-primary ring-2 ring-brand-primary' : 'bg-gray-100 text-gray-400'
                }`}>
                  {isDone ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className={`text-xs ${isActive || isDone ? 'text-brand-dark font-medium' : 'text-gray-400'}`}>
                  {s.title}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${step > s.num ? 'bg-brand-primary' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="card p-6"
      >
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-brand-dark">Crop Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Crop"
                value={form.crop}
                onChange={handleChange('crop')}
                placeholder="e.g. Tomato"
                required
              />
              <Input
                label="Variety"
                value={form.variety}
                onChange={handleChange('variety')}
                placeholder="e.g. Red Nashik"
              />
              <Input
                label="Quantity"
                type="number"
                value={form.quantity}
                onChange={handleChange('quantity')}
                placeholder="e.g. 10"
                required
              />
              <Select
                label="Unit"
                options={[
                  { label: 'tonnes', value: 'tonnes' },
                  { label: 'quintals', value: 'quintals' },
                  { label: 'kg', value: 'kg' },
                ]}
                value={form.unit}
                onChange={handleChange('unit')}
              />
              <Select
                label="Quality / Grade"
                options={[
                  { label: 'Grade A', value: 'Grade A' },
                  { label: 'Grade B', value: 'Grade B' },
                  { label: 'Grade C', value: 'Grade C' },
                ]}
                value={form.quality}
                onChange={handleChange('quality')}
              />
              <Input
                label="Location"
                value={form.location}
                onChange={handleChange('location')}
                placeholder="e.g. Pune"
                required
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-brand-dark">Selling Constraints</h2>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <p className="text-sm text-amber-800">
                AgriSetu respects your selling constraints. We do NOT assume you can wait indefinitely for higher prices.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Available From" type="date" value={form.availableFrom} onChange={handleChange('availableFrom')} />
              <Input label="Selling Deadline" type="date" value={form.sellingDeadline} onChange={handleChange('sellingDeadline')} />
              <div className="flex items-center gap-3 pt-6">
                <input type="checkbox" id="storage" checked={form.storageAvailable} onChange={handleChange('storageAvailable')} className="w-5 h-5 rounded accent-brand-primary" />
                <label htmlFor="storage" className="text-sm font-medium text-brand-dark">Storage Available</label>
              </div>
              <Input label="Maximum Waiting Period" value={form.maxWaitingPeriod} onChange={handleChange('maxWaitingPeriod')} placeholder="e.g. 3 days" />
              <Input label="Minimum Acceptable Price (₹/q)" type="number" value={form.minAcceptablePrice} onChange={handleChange('minAcceptablePrice')} placeholder="e.g. 2200" />
              <Input label="Indicative Price (₹/q)" type="number" value={form.indicativePrice} onChange={handleChange('indicativePrice')} placeholder="e.g. 2350" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-brand-dark">Crop Images</h2>
            <p className="text-sm text-neutral-muted">Upload images of your crop for AI quality analysis.</p>
            
            <div 
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleImageUpload({ target: { files: e.dataTransfer.files } });
              }}
              className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-brand-primary transition-colors cursor-pointer bg-gray-50/50"
            >
              <input 
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mx-auto mb-3">
                <Image className="w-6 h-6 text-brand-primary" />
              </div>
              <p className="text-sm font-medium text-brand-dark">Drag & drop or click to upload</p>
              <p className="text-xs text-neutral-muted mt-1">PNG, JPG up to 5MB each</p>
            </div>

            {/* Image Preview Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {images.map((img, i) => (
                  <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-100">
                    <img src={`${API_URL}${img}`} alt={`Crop ${i}`} className="w-full h-full object-cover" />
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                      className="absolute top-1 right-1 p-1 bg-white/90 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity text-status-error"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* ML Analysis Result */}
            {mlResult && (
              <div className={`p-4 rounded-xl border ${
                mlResult.status === 'completed' ? 'bg-brand-verylight border-brand-light' : 
                mlResult.status === 'failed' ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-brand-dark flex items-center gap-2">
                    AI Quality Analysis
                    {mlResult.status === 'pending' && <Loader2 className="w-4 h-4 animate-spin text-brand-primary" />}
                  </h3>
                  <Badge variant={
                    mlResult.status === 'completed' ? 'success' : 
                    mlResult.status === 'failed' ? 'error' : 'neutral'
                  }>
                    {mlResult.status.toUpperCase()}
                  </Badge>
                </div>
                
                {mlResult.status === 'completed' ? (
                  <div className="space-y-1">
                    <p className="text-sm text-brand-dark">
                      AI Condition Assessment: <span className="font-bold text-brand-primary">{mlResult.prediction ? mlResult.prediction.replace('__', ' — ') : 'Completed'}</span>
                    </p>
                    {mlResult.confidence != null && (
                      <p className="text-xs text-neutral-muted">
                        Confidence: {(mlResult.confidence > 1 ? mlResult.confidence : mlResult.confidence * 100).toFixed(1)}%
                      </p>
                    )}
                  </div>
                ) : mlResult.status === 'failed' ? (
                  <div className="flex items-start gap-2 text-sm text-status-error">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p>{mlResult.error || 'Analysis failed. Please try again.'}</p>
                  </div>
                ) : (
                  <p className="text-sm text-neutral-muted">Processing your images to determine crop quality...</p>
                )}
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-brand-dark">Review</h2>
            <p className="text-sm text-neutral-muted">Please review your crop lot details before submitting.</p>
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xs text-neutral-muted mb-1 uppercase tracking-wider font-semibold">Crop Details</p>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-neutral-muted">Crop & Variety</p>
                    <p className="font-bold text-brand-dark">{form.crop} {form.variety && `(${form.variety})`}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-muted">Quantity</p>
                    <p className="font-bold text-brand-dark">{form.quantity} {form.unit}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-muted">Quality / Grade</p>
                    <p className="font-bold text-brand-dark">{form.quality}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-muted">Location</p>
                    <p className="font-bold text-brand-dark">{form.location}, Maharashtra</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-xs text-neutral-muted mb-1 uppercase tracking-wider font-semibold">Selling Constraints</p>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-neutral-muted">Availability Window</p>
                    <p className="font-bold text-brand-dark">{form.availableFrom} to {form.sellingDeadline}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-muted">Storage & Waiting</p>
                    <p className="font-bold text-brand-dark">
                      {form.storageAvailable ? 'Storage Available' : 'No Storage'} 
                      {form.maxWaitingPeriod && ` • ${form.maxWaitingPeriod}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-muted">Pricing</p>
                    <p className="font-bold text-brand-dark">
                      Min: ₹{form.minAcceptablePrice}/q
                      {form.indicativePrice && ` • Indicative: ₹${form.indicativePrice}/q`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Images Review */}
            {images.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-neutral-muted uppercase tracking-wider font-semibold">Uploaded Images</p>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <img key={i} src={`${API_URL}${img}`} alt="" className="w-20 h-20 object-cover rounded-lg border border-gray-100 flex-shrink-0" />
                  ))}
                </div>
              </div>
            )}

            {/* ML Review */}
            {mlResult && mlResult.status === 'completed' && (
              <div className="p-4 rounded-xl bg-brand-light/30 border border-brand-light flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <ClipboardCheck className="w-6 h-6 text-brand-primary" />
                </div>
                <div>
                  <p className="text-xs text-brand-deep/70 font-semibold uppercase tracking-wider">AI Quality Verified</p>
                  <p className="text-sm font-bold text-brand-dark">Grade {mlResult.prediction} ({(mlResult.confidence * 100).toFixed(1)}% confidence)</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          {step > 1 ? (
            <Button variant="ghost" onClick={prev} disabled={isSubmitting || isAnalyzing}>Back</Button>
          ) : <div />}
          {step < 4 ? (
            <Button variant="primary" onClick={next} disabled={isSubmitting || isAnalyzing}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Continue <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button variant="primary" onClick={handleSubmit} disabled={isSubmitting || isAnalyzing}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {isEditMode ? 'Update Crop Lot' : 'Add Crop Lot'}
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
