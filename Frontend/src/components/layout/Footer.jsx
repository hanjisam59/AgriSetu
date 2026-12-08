import { Link } from 'react-router-dom';
import { Sprout, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-dark text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-brand-primary flex items-center justify-center">
                <Sprout className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">AgriSetu</span>
            </div>
            <p className="text-sm text-white/70 max-w-md mb-4">
              AI-powered market intelligence connecting farmers with the right markets and buyers.
              Sell smarter, earn better.
            </p>
            <p className="text-xs text-white/50">
              Demo platform. All data is mock. No real transactions occur.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/role-selection" className="hover:text-white">Get Started</Link></li>
              <li><Link to="/farmer/login" className="hover:text-white">Farmer Login</Link></li>
              <li><Link to="/buyer/login" className="hover:text-white">Buyer Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> hello@agrisetu.demo</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +91 1800 123 4567</li>
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Pune, Maharashtra</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-white/50">
          &copy; 2025 AgriSetu. Demo project for educational purposes.
        </div>
      </div>
    </footer>
  );
}
