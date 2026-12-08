import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Users, ScanLine } from 'lucide-react';
import Badge from '../common/Badge';

export default function AIInsightCard({ type, title, value, subtitle, trend }) {
  const icons = {
    quality: <ScanLine className="w-6 h-6" />,
    price: <TrendingUp className="w-6 h-6" />,
    demand: <Users className="w-6 h-6" />,
    matching: <Sparkles className="w-6 h-6" />,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card card-hover p-5 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-brand-light/40 rounded-full -translate-y-8 translate-x-8" />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div className="w-11 h-11 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center">
            {icons[type]}
          </div>
          <Badge variant="info">AI Powered</Badge>
        </div>
        <h4 className="text-sm font-semibold text-neutral-muted">{title}</h4>
        <p className="text-2xl font-bold text-brand-dark mt-1">{value}</p>
        {subtitle && <p className="text-xs text-neutral-muted mt-1">{subtitle}</p>}
        {trend && (
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp className="w-3.5 h-3.5 text-status-success" />
            <span className="text-xs font-medium text-status-success">{trend}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
