import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Receipt, Users, ScanLine, Check, Package } from 'lucide-react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../context/AppContext';

const categories = ['All', 'Offers', 'Crops', 'Requirements', 'Transactions', 'System'];

const iconMap = {
  offer: <Receipt className="w-5 h-5 text-brand-primary" />,
  requirement: <Users className="w-5 h-5 text-brand-primary" />,
  market: <Bell className="w-5 h-5 text-brand-primary" />,
  ai: <ScanLine className="w-5 h-5 text-brand-primary" />,
  check: <Check className="w-5 h-5 text-brand-primary" />,
  crop: <Package className="w-5 h-5 text-brand-primary" />,
};

export default function BuyerNotifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead, showToast, user } = useApp();
  const [category, setCategory] = useState('All');
  
  const currentUserId = user?._id || user?.id;
  const buyerNotifs = notifications.filter((n) => 
    n.role === 'buyer' && (!n.userId || n.userId === currentUserId)
  );
  const filtered = category === 'All' ? buyerNotifs : buyerNotifs.filter((n) => n.category === category);
  const unreadCount = buyerNotifs.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Notifications</h1>
          <p className="section-subtitle">{unreadCount} unread notifications</p>
        </div>
        <Button variant="ghost" onClick={() => { markAllNotificationsRead('buyer'); showToast('All notifications marked as read', 'success'); }}>
          Mark All Read
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              category === c ? 'bg-brand-primary text-white' : 'bg-white text-neutral-muted hover:bg-gray-50 border border-gray-100'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" message="You're all caught up!" />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`card p-4 flex items-start gap-3 ${!n.read ? 'border-brand-light' : ''}`}
            >
              <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                {iconMap[n.icon] || <Bell className="w-5 h-5 text-brand-primary" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-brand-dark">{n.title}</p>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-brand-primary" />}
                </div>
                <p className="text-sm text-neutral-muted mt-0.5">{n.message}</p>
                <p className="text-xs text-neutral-muted/70 mt-1">{n.timestamp}</p>
              </div>
              {!n.read && (
                <button
                  onClick={() => { markNotificationRead(n.id); showToast('Marked as read', 'info'); }}
                  className="text-xs text-brand-primary hover:underline"
                >
                  Mark Read
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
