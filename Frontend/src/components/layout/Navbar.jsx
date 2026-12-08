import { Bell, Menu, Search, User } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export default function Navbar({ onMenuClick, role }) {
  const { notifications, user, logout } = useApp();
  const navigate = useNavigate();
  const unreadCount = notifications.filter((n) => n.role === role && !n.read).length;

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3 flex-1">
          <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
            <Menu className="w-5 h-5 text-brand-dark" />
          </button>
          <div className="relative flex-1 max-w-md hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search crops, buyers, markets..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NavLink
            to={role === 'farmer' ? '/farmer/notifications' : '/buyer/notifications'}
            className="relative p-2.5 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <Bell className="w-5 h-5 text-brand-dark" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-status-error text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </NavLink>
          <NavLink
            to={role === 'farmer' ? '/farmer/profile' : '/buyer/profile'}
            className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-brand-dark hidden sm:block">
              {user?.fullName || user?.businessName || (role === 'farmer' ? 'Farmer' : 'Buyer')}
            </span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
