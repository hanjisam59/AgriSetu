import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, XCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-status-success" />,
    error: <XCircle className="w-5 h-5 text-status-error" />,
    info: <Info className="w-5 h-5 text-status-info" />,
    warning: <AlertCircle className="w-5 h-5 text-status-warning" />,
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="flex items-center gap-3 bg-white rounded-xl shadow-card-hover border border-gray-100 px-4 py-3"
          >
            {icons[toast.type] || icons.success}
            <p className="text-sm font-medium text-brand-dark flex-1">{toast.message}</p>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-gray-400 hover:text-brand-dark"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
