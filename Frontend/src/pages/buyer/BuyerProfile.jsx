import { Building2, Phone, Mail, MapPin, BadgeCheck, Star, Package } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { mockBuyers } from '../../data/mockData';
import Badge from '../../components/common/Badge';

export default function BuyerProfile() {
  const { user } = useApp();
  const buyer = mockBuyers[0];
  const profile = user ? { ...buyer, ...user } : buyer;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="section-title">Buyer Profile</h1>
        <p className="section-subtitle">Your business information</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-brand-light flex items-center justify-center">
            <Building2 className="w-10 h-10 text-brand-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-brand-dark">{profile.name}</h2>
              {profile.verified && <BadgeCheck className="w-5 h-5 text-brand-primary" />}
            </div>
            <p className="text-sm text-neutral-muted">{profile.type} &middot; {profile.location}</p>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="text-sm font-semibold text-brand-dark">{profile.rating}</span>
              <span className="text-xs text-neutral-muted">&middot; {profile.totalTransactions} transactions</span>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Building2 className="w-3 h-3" /> Business Name</p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{profile.name}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Package className="w-3 h-3" /> Contact Person</p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{profile.contactPerson}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Mail className="w-3 h-3" /> Email</p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{profile.email}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Phone className="w-3 h-3" /> Mobile</p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{profile.mobile}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><MapPin className="w-3 h-3" /> Business Location</p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{profile.location}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1"><Package className="w-3 h-3" /> Buyer Type</p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{profile.type}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted">Verification Status</p>
            <Badge variant={profile.verified ? 'success' : 'warning'}>{profile.verified ? 'Verified' : 'Pending'}</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
