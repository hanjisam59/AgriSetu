import { User, Phone, Mail, MapPin, Globe, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { mockFarmers } from '../../data/mockData';

export default function FarmerProfile() {
  const { user } = useApp();
  const farmer = mockFarmers[0] || {};

  const name = user?.fullName || user?.name || farmer.name || 'Farmer';
  const mobile = user?.phone || user?.mobile || farmer.mobile || '—';
  const email = user?.email || farmer.email || '—';
  const village = user?.village || farmer.village || '—';
  const district = user?.district || farmer.district || 'Maharashtra';
  const state = user?.state || farmer.state || 'Maharashtra';
  const preferredLanguage = user?.preferredLanguage || farmer.preferredLanguage || 'English / Marathi';

  // Calculate real profile completion
  const fields = [name, user?.phone || user?.mobile, user?.email, user?.district, user?.state];
  const filledCount = fields.filter(Boolean).length;
  const completionPercentage = Math.round((filledCount / fields.length) * 100);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="section-title">Farmer Profile</h1>
        <p className="section-subtitle">Your registered AgriSetu account information</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-brand-light flex items-center justify-center">
            <User className="w-10 h-10 text-brand-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-brand-dark">{name}</h2>
            <p className="text-sm text-neutral-muted">{district}, {state}</p>
          </div>
        </div>

        {/* Profile Completion */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-neutral-muted">Profile Details</span>
            <span className="font-semibold text-brand-dark">{completionPercentage}% complete</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-primary transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1">
              <User className="w-3 h-3" /> Full Name
            </p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{name}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1">
              <Phone className="w-3 h-3" /> Mobile Number
            </p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{mobile}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1">
              <Mail className="w-3 h-3" /> Email Address
            </p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{email}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1">
              <MapPin className="w-3 h-3" /> District
            </p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{district}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1">
              <MapPin className="w-3 h-3" /> State
            </p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{state}</p>
          </div>
          <div className="p-4 rounded-xl bg-gray-50">
            <p className="text-xs text-neutral-muted flex items-center gap-1">
              <Globe className="w-3 h-3" /> Preferred Language
            </p>
            <p className="text-sm font-semibold text-brand-dark mt-1">{preferredLanguage}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
