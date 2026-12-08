import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, ScanLine, Users, Receipt, Check, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../context/AppContext';

const categories = ['All', 'Offers', 'Market', 'AI Insights', 'Buyer Requirements', 'Transactions', 'System'];

const iconMap = {
  offer: <Receipt className="w-5 h-5 text-brand-primary" />,
  requirement: <Users className="w-5 h-5 text-brand-primary" />,
  market: <Bell className="w-5 h-5 text-brand-primary" />,
  ai: <ScanLine className="w-5 h-5 text-brand-primary" />,
  check: <Check className="w-5 h-5 text-brand-primary" />,
  crop: <Bell className="w-5 h-5 text-brand-primary" />,
};

export default function FarmerNotifications() {
  const { notifications, fetchNotifications, markNotificationRead, markAllNotificationsRead, showToast, user } = useApp();
  const [category, setCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Pull the authenticated farmer's notifications from MongoDB on open so the
  // page never shows a stale/empty state after a requirement is posted.
  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoading(true);
      const result = await fetchNotifications();
      if (!active) return;
      setError(result && result.success === false ? (result.message || 'Failed to load notifications') : '');
      setIsLoading(false);
    })();
    return () => { active = false; };
  }, [fetchNotifications]);

  const currentUserId = String(user?._id || user?.id || '');
  const farmerNotifs = notifications.filter((n) => 
    n.role === 'farmer' && (!n.userId || String(n.userId) === currentUserId)
  );
  const filtered = category === 'All' ? farmerNotifs : farmerNotifs.filter((n) => n.category === category);
  const unreadCount = farmerNotifs.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Notifications</h1>
          <p className="section-subtitle">{unreadCount} unread notifications</p>
        </div>
        <Button variant="ghost" onClick={() => { markAllNotificationsRead('farmer'); showToast('All notifications marked as read', 'success'); }}>
          Mark All Read
        </Button>
      </div>

      {/* Category Tabs */}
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

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <EmptyState icon={AlertCircle} title="Couldn't load notifications" message={error} />
      ) : filtered.length === 0 ? (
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
              <div className="flex flex-col items-end gap-1">
                {n.offerId && (
                  <Link
                    to="/farmer/offers"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs text-brand-primary hover:underline whitespace-nowrap"
                  >
                    View Offer
                  </Link>
                )}
                {!n.read && (
                  <button
                    onClick={() => { markNotificationRead(n.id); showToast('Marked as read', 'info'); }}
                    className="text-xs text-brand-primary hover:underline whitespace-nowrap"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
