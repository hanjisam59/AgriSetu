import { useState } from 'react';
import { Bell, Globe, Shield, Smartphone } from 'lucide-react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { useApp } from '../../context/AppContext';

export default function FarmerSettings() {
  const { showToast } = useApp();
  const [settings, setSettings] = useState({
    language: 'Marathi',
    notifications: { offers: true, market: true, ai: true, buyerReq: true, transactions: true },
    twoFactor: false,
  mobile: '9876543210',
  email: 'rajesh@agrisetu.demo',
  currentPassword: '',
    newPassword: '',
  confirmPassword: '',
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="section-title">Settings</h1>
        <p className="section-subtitle">Manage your preferences and account</p>
      </div>

      {/* Notifications */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-brand-primary" />
          <h3 className="text-base font-bold text-brand-dark">Notification Preferences</h3>
        </div>
        <div className="space-y-3">
          {[
            { key: 'offers', label: 'New Offers' },
            { key: 'market', label: 'Market Updates' },
            { key: 'ai', label: 'AI Insights' },
            { key: 'buyerReq', label: 'Buyer Requirements' },
            { key: 'transactions', label: 'Transaction Updates' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
              <span className="text-sm text-brand-dark">{item.label}</span>
              <input
                type="checkbox"
                checked={settings.notifications[item.key]}
                onChange={(e) => setSettings({ ...settings, notifications: { ...settings.notifications, [item.key]: e.target.checked } })}
                className="w-5 h-5 rounded accent-brand-primary"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-brand-primary" />
          <h3 className="text-base font-bold text-brand-dark">Language</h3>
        </div>
        <Select
          label="Preferred Language"
          value={settings.language}
          onChange={(e) => setSettings({ ...settings, language: e.target.value })}
          options={['Marathi', 'Hindi', 'English', 'Kannada']}
        />
      </div>

      {/* Security */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-brand-primary" />
          <h3 className="text-base font-bold text-brand-dark">Security</h3>
        </div>
        <div className="space-y-4">
          <Input label="Current Password" type="password" value={settings.currentPassword} onChange={(e) => setSettings({ ...settings, currentPassword: e.target.value })} placeholder="Enter current password" />
          <Input label="New Password" type="password" value={settings.newPassword} onChange={(e) => setSettings({ ...settings, newPassword: e.target.value })} placeholder="Enter new password" />
          <Input label="Confirm Password" type="password" value={settings.confirmPassword} onChange={(e) => setSettings({ ...settings, confirmPassword: e.target.value })} placeholder="Re-enter new password" />
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-neutral-muted" />
              <span className="text-sm text-brand-dark">Two-Factor Authentication</span>
            </div>
            <input
              type="checkbox"
              checked={settings.twoFactor}
              onChange={(e) => setSettings({ ...settings, twoFactor: e.target.checked })}
              className="w-5 h-5 rounded accent-brand-primary"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button variant="primary" onClick={() => showToast('Settings saved successfully', 'success')}>
          Save Changes
        </Button>
      </div>
    </div>
  );
}
