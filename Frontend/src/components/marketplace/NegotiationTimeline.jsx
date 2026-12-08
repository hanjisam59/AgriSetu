import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Handshake } from 'lucide-react';
import Badge from '../common/Badge';

export default function NegotiationTimeline({ negotiation, status }) {
  const isCompleted = status === 'Accepted' || status === 'Completed';

  return (
    <div className="space-y-4">
      {negotiation.map((msg, i) => {
        const isFarmer = msg.role === 'farmer';
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, x: isFarmer ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`flex gap-3 ${isFarmer ? 'flex-row' : 'flex-row-reverse'}`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isFarmer ? 'bg-brand-light text-brand-primary' : 'bg-amber-50 text-amber-600'
            }`}>
              {isFarmer ? 'F' : 'B'}
            </div>
            <div className={`max-w-[75%] ${isFarmer ? '' : 'text-right'}`}>
              <div className={`card p-4 ${isFarmer ? 'border-brand-light' : 'border-amber-50'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-brand-dark">{msg.author}</span>
                  <span className="text-xs text-neutral-muted">{msg.timestamp}</span>
                </div>
                <p className="text-sm text-brand-dark">{msg.message}</p>
                {msg.price > 0 && (
                  <div className="mt-2 flex gap-3 text-xs">
                    <span className="badge-neutral">₹{msg.price}/q</span>
                    <span className="badge-neutral">{msg.quantity} tonnes</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}

      {isCompleted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center gap-2 py-4"
        >
          <div className="flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-light text-brand-deep font-bold">
            <Handshake className="w-5 h-5" />
            DEAL CONFIRMED
          </div>
        </motion.div>
      )}
    </div>
  );
}
