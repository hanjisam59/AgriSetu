import {
  LayoutDashboard, Package, ScanLine, BarChart3, TrendingUp,
  Users, Handshake, Bell, Receipt, User, Settings, Calculator,
} from 'lucide-react';

export const farmerSidebarItems = [
  { path: '/farmer/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { path: '/farmer/crops', label: 'My Crops', icon: <Package className="w-5 h-5" /> },
  { path: '/farmer/profit-calculator', label: 'Cost & Profit', icon: <Calculator className="w-5 h-5" /> },
  { path: '/farmer/market-intelligence', label: 'Market Intelligence', icon: <BarChart3 className="w-5 h-5" /> },
  { path: '/farmer/price-prediction', label: 'Price Prediction', icon: <TrendingUp className="w-5 h-5" /> },
  { path: '/farmer/ai-quality', label: 'AI Crop Quality', icon: <ScanLine className="w-5 h-5" /> },
  { path: '/farmer/demand', label: 'Demand Intelligence', icon: <Users className="w-5 h-5" /> },
  { path: '/farmer/buyers', label: 'Find Buyers', icon: <Handshake className="w-5 h-5" /> },
  { path: '/farmer/offers', label: 'My Offers', icon: <Receipt className="w-5 h-5" /> },
  { path: '/farmer/notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
  { path: '/farmer/transactions', label: 'Transactions', icon: <Receipt className="w-5 h-5" /> },
  { path: '/farmer/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  { path: '/farmer/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];

export const buyerSidebarItems = [
  { path: '/buyer/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { path: '/buyer/crops', label: 'Find Crops', icon: <Package className="w-5 h-5" /> },
  { path: '/buyer/requirements', label: 'My Requirements', icon: <Receipt className="w-5 h-5" /> },
  { path: '/buyer/offers', label: 'Offers', icon: <Handshake className="w-5 h-5" /> },
  { path: '/buyer/negotiations', label: 'Negotiations', icon: <Handshake className="w-5 h-5" /> },
  { path: '/buyer/purchases', label: 'Purchases', icon: <Receipt className="w-5 h-5" /> },
  { path: '/buyer/notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
  { path: '/buyer/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  { path: '/buyer/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];
