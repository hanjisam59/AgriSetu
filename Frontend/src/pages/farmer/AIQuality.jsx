import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, ScanLine, Info } from 'lucide-react';
import Button from '../../components/common/Button';
import { useApp } from '../../context/AppContext';

export default function AIQuality() {
  const { analyzeQuality, fetchQualityHistory, showToast } = useApp();
  const [preview, setPreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(async () => {
    const data = await fetchQualityHistory();
    setHistory(data);
  }, [fetchQualityHistory]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreview(ev.target.result);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;
    
    setAnalyzing(true);
    const response = await analyzeQuality(imageFile);
    
    if (response.success) {
      setResult(response.data);
      showToast('Analysis completed successfully', 'success');
      loadHistory();
    } else {
      showToast(response.message || 'Analysis failed', 'error');
    }
    setAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">AI Crop Quality Analysis</h1>
        <p className="section-subtitle">Analyze the visible condition of your crop using AI.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Area */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-brand-dark mb-4">Upload Crop Image</h3>
          {!preview ? (
            <label className="block border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center hover:border-brand-primary transition-colors cursor-pointer">
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              <Upload className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-neutral-muted">Drag & drop or click to upload</p>
              <p className="text-xs text-neutral-muted/70 mt-1">PNG, JPG up to 5MB</p>
            </label>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden">
                <img src={preview} alt="Crop" className="w-full h-64 object-cover" />
                <button
                  onClick={() => { setPreview(null); setImageFile(null); setResult(null); }}
                  className="absolute top-2 right-2 p-2 rounded-lg bg-black/50 text-white hover:bg-black/70"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <Button variant="primary" onClick={handleAnalyze} disabled={analyzing} className="w-full">
                <ScanLine className="w-4 h-4" /> {analyzing ? 'Analyzing...' : 'Analyze Image'}
              </Button>
            </div>
          )}

          {analyzing && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-brand-primary">
              <div className="w-4 h-4 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
              Running AI analysis...
            </div>
          )}
        </div>

        {/* Results */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-brand-dark mb-4">Analysis Result</h3>
          {!result ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ScanLine className="w-10 h-10 text-gray-200 mb-3" />
              <p className="text-sm text-neutral-muted">Upload an image and run analysis to see results.</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="p-4 rounded-xl bg-brand-light">
                <div>
                  <p className="text-xs text-brand-deep/70">Predicted class</p>
                  <p className="text-lg font-bold text-brand-deep">{result.label}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-neutral-muted">Confidence</p>
                <p className="text-lg font-bold text-brand-primary">{result.confidence.toFixed(1)}%</p>
              </div>

              {/* Confidence meter */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-neutral-muted">Confidence Level</span>
                  <span className="font-semibold text-brand-dark">{result.confidence.toFixed(1)}%</span>
                </div>
                <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.max(0, result.confidence))}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-emerald"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">{result.disclaimer}</p>
                </div>
              </div>

              <p className="text-xs text-neutral-muted">Analyzed at: {result.timestamp}</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Supported Crops */}
      <div className="card p-6">
        <h3 className="text-base font-bold text-brand-dark mb-4">Supported Crops</h3>
        <p className="text-sm text-neutral-muted">
          The AI model provides instant quality grading across 28 classifications (Healthy and Rotten condition) for Apple, Banana, Bell pepper, Carrot, Cucumber, Grape, Guava, Jujube, Mango, Orange, Pomegranate, Potato, Strawberry, and Tomato.
        </p>
      </div>

      {/* Previous Results */}
      <div>
        <h3 className="section-title mb-4">Previous Analyses</h3>
        {history.length === 0 ? (
          <div className="card p-8 text-center">
            <ScanLine className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-neutral-muted">No previous analyses found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((r) => (
              <div key={r._id || r.id} className="card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center">
                  <ScanLine className="w-5 h-5 text-brand-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-brand-dark">{r.label || [r.crop, r.condition].filter(Boolean).join(' — ')}</p>
                  {r.disclaimer && <p className="text-xs text-neutral-muted">{r.disclaimer}</p>}
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-brand-primary">{r.confidence}%</p>
                  <p className="text-xs text-neutral-muted">
                    {new Date(r.analyzedAt || r.timestamp).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
