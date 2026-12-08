import { motion } from 'framer-motion';
import { Check, Truck, Package, Handshake, ClipboardCheck, Home, CircleCheck } from 'lucide-react';

export default function TransactionTimeline({ timeline }) {
  const icons = {
    Offer: ClipboardCheck,
    Negotiation: Handshake,
    Accepted: Check,
    Transportation: Truck,
    Delivery: Home,
    Completed: CircleCheck,
  };

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

      <div className="space-y-6">
        {timeline.map((step, i) => {
          const Icon = icons[step.step] || Check;
          const statusColors = {
            completed: 'bg-brand-primary text-white',
            current: 'bg-amber-500 text-white ring-4 ring-amber-100',
            pending: 'bg-gray-100 text-gray-400',
          };

          return (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15 }}
              className="flex items-start gap-4 relative"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 z-10 transition-all ${statusColors[step.status]}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="pt-2">
                <h4 className={`text-sm font-semibold ${
                  step.status === 'pending' ? 'text-gray-400' : 'text-brand-dark'
                }`}>
                  {step.step}
                </h4>
                {step.timestamp && (
                  <p className="text-xs text-neutral-muted mt-0.5">{step.timestamp}</p>
                )}
                {step.status === 'current' && (
                  <span className="badge-warning mt-1 inline-block">In Progress</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
