import { PackageX } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EmptyState({ icon: Icon = PackageX, title, message, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-300" />
      </div>
      <h3 className="text-base font-semibold text-brand-dark mb-1">{title}</h3>
      {message && <p className="text-sm text-neutral-muted max-w-sm">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}
