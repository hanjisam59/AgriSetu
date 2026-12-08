import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, Package, ArrowRight, Check } from 'lucide-react';

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-brand-verylight flex flex-col">
      <nav className="px-6 py-4">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-primary flex items-center justify-center">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-brand-deep">AgriSetu</span>
        </Link>
      </nav>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-10">
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold text-brand-dark mb-2"
            >
              Choose how you want to use AgriSetu
            </motion.h1>
            <p className="text-neutral-muted">Select your role to get started</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Farmer Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card card-hover p-8 cursor-pointer group"
              onClick={() => navigate('/farmer/login')}
            >
              <div className="w-16 h-16 rounded-2xl bg-brand-light flex items-center justify-center mb-5">
                <Sprout className="w-8 h-8 text-brand-primary" />
              </div>
              <h2 className="text-2xl font-bold text-brand-dark mb-3">FARMER</h2>
              <p className="text-sm text-neutral-muted mb-6">
                Analyze your crops, understand markets, discover buyers and make smarter selling decisions.
              </p>
              <ul className="space-y-2 mb-6">
                {['AI crop quality analysis', 'Market intelligence & price prediction', 'Find verified buyers', 'Two-way negotiation'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-neutral-muted">
                    <Check className="w-4 h-4 text-brand-primary" /> {item}
                  </li>
                ))}
              </ul>
              <button className="btn-primary w-full group-hover:shadow-lg">
                Continue as Farmer <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            {/* Buyer Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card card-hover p-8 cursor-pointer group"
              onClick={() => navigate('/buyer/login')}
            >
              <div className="w-16 h-16 rounded-2xl bg-brand-light flex items-center justify-center mb-5">
                <Package className="w-8 h-8 text-brand-primary" />
              </div>
              <h2 className="text-2xl font-bold text-brand-dark mb-3">BUYER</h2>
              <p className="text-sm text-neutral-muted mb-6">
                Discover available crops, post requirements and connect with farmers.
              </p>
              <ul className="space-y-2 mb-6">
                {['Browse available crop lots', 'Post your requirements', 'View visual crop quality', 'Direct negotiation with farmers'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-neutral-muted">
                    <Check className="w-4 h-4 text-brand-primary" /> {item}
                  </li>
                ))}
              </ul>
              <button className="btn-primary w-full group-hover:shadow-lg">
                Continue as Buyer <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
