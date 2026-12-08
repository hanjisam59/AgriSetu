import { motion } from 'framer-motion';

export default function KpiCard({ icon, label, value, trend, subtitle, color = 'primary' }) {
  const colors = {
    primary: 'bg-brand-light text-brand-primary',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    blue: 'bg-sky-50 text-sky-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card card-hover p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
          {icon}
        </div>
        {trend && (
          <span className="text-xs font-medium text-status-success">{trend}</span>
        )}
      </div>
      <p className="text-xs text-neutral-muted">{label}</p>
      <p className="text-2xl font-bold text-brand-dark mt-0.5">{value}</p>
      {subtitle && <p className="text-xs text-neutral-muted mt-0.5 truncate">{subtitle}</p>}
    </motion.div>
  );
}
