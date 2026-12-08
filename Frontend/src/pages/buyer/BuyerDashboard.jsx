import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Handshake, Receipt, TrendingUp, ArrowRight, Users, Bell } from 'lucide-react';
import KpiCard from '../../components/common/KpiCard';
import AvailableCropCard from '../../components/buyer/AvailableCropCard';
import Badge from '../../components/common/Badge';
import OfferModal from '../../components/marketplace/OfferModal';
import { useApp } from '../../context/AppContext';

export default function BuyerDashboard() {
  const navigate = useNavigate();
  const { cropLots, offers, requirements, notifications, user } = useApp();
  const [offerTarget, setOfferTarget] = useState(null);

  const currentUserId = String(user?._id || user?.id || '');
  const availableCrops = cropLots.filter((c) => {
    // Only show published lots
    if (c.status !== 'published') return false;

    // Hide lots for which the current buyer has already sent an offer.
    const hasExistingOffer = offers.some(
      (o) =>
        String(o.cropLotId || '') === String(c._id || '') &&
        String(o.fromId || '') === currentUserId
    );
    return !hasExistingOffer;
  });
  const incomingOffers = offers.filter((o) => o.toRole === 'buyer' && (String(o.toId || '') === currentUserId || !o.toId));
  const buyerNotifs = notifications.filter((n) => 
    n.role === 'buyer' && (!n.userId || n.userId === currentUserId) && !n.read
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-dark">Welcome back, Buyer</h1>
        <p className="text-sm text-neutral-muted mt-1">Discover available crops and connect with farmers.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={<Receipt className="w-5 h-5" />} label="Active Requirements" value={requirements.length} color="primary" />
        <KpiCard icon={<Package className="w-5 h-5" />} label="Available Crop Lots" value={availableCrops.length} color="emerald" />
        <KpiCard icon={<Handshake className="w-5 h-5" />} label="Incoming Offers" value={incomingOffers.length} color="amber" />
        <KpiCard icon={<TrendingUp className="w-5 h-5" />} label="Active Deals" value="3" color="blue" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Available Crops</h2>
          <Link to="/buyer/crops" className="text-sm text-brand-primary hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableCrops.slice(0, 3).map((crop) => (
            <AvailableCropCard 
              key={crop._id} 
              crop={crop} 
              onView={(c) => navigate(`/buyer/crops/${c._id}`)} 
              onMakeOffer={(c) => setOfferTarget(c)} 
            />
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="section-title mb-4">Recent Notifications</h2>
          <div className="space-y-3">
            {buyerNotifs.slice(0, 4).map((n) => (
              <Link key={n.id} to="/buyer/notifications" className="card p-4 flex items-start gap-3 hover:shadow-card-hover">
                <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                  <Bell className="w-5 h-5 text-brand-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-brand-dark">{n.title}</p>
                  <p className="text-xs text-neutral-muted mt-0.5">{n.message}</p>
                  <p className="text-xs text-neutral-muted/70 mt-1">{n.timestamp}</p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full bg-brand-primary flex-shrink-0 mt-1" />}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="section-title mb-4">Your Requirements</h2>
          <div className="space-y-3">
            {requirements.slice(0, 4).map((r) => (
              <Link key={r.id} to="/buyer/requirements" className="card p-4 hover:shadow-card-hover">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-brand-dark">{r.crop}</span>
                  <Badge variant="success">{r.status}</Badge>
                </div>
                <p className="text-xs text-neutral-muted">{r.quantity} {r.unit} &middot; {r.quality} &middot; ₹{r.targetPrice}/q &middot; {r.location}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <OfferModal
        isOpen={!!offerTarget}
        onClose={() => setOfferTarget(null)}
        toName={offerTarget?.farmerName || offerTarget?.farmer?.fullName}
        toId={offerTarget?.farmerId || offerTarget?.farmer?._id}
        cropLotId={offerTarget?._id}
        crop={offerTarget?.crop}
        quantity={offerTarget?.quantity}
        unit={offerTarget?.unit}
        quality={offerTarget?.quality}
        pricePerQuintal={offerTarget?.indicativePrice}
        role="buyer"
      />
    </div>
  );
}
