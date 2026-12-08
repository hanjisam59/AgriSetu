import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sprout, TrendingUp, Users, Wallet, ScanLine, Target, ArrowRight,
  Package, MapPin, BarChart3, Handshake, Shield, Bell, CheckCircle2,
  Truck, Calendar, Star,
} from 'lucide-react';
import Footer from '../components/layout/Footer';

const HERO_IMG = 'https://images.pexels.com/photos/39507429/pexels-photo-39507429.jpeg?auto=compress&cs=tinysrgb&w=1920';
const VEG_IMG = 'https://images.pexels.com/photos/37321079/pexels-photo-37321079.jpeg?auto=compress&cs=tinysrgb&w=940';
const TECH_IMG = 'https://images.pexels.com/photos/16678079/pexels-photo-16678079.jpeg?auto=compress&cs=tinysrgb&w=940';

function FloatingCard({ icon, label, value, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-premium border border-white/40 min-w-[160px]"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center">
          {icon}
        </div>
        <div>
          <p className="text-xs text-neutral-muted">{label}</p>
          <p className="text-lg font-bold text-brand-dark">{value}</p>
        </div>
      </div>
    </motion.div>
  );
}

function HowItWorksStep({ num, title, desc, icon, isLast }) {
  return (
    <div className="relative flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-brand-light text-brand-primary flex items-center justify-center mb-4 relative z-10">
        {icon}
      </div>
      <span className="text-xs font-bold text-brand-primary mb-1">STEP {num}</span>
      <h3 className="text-sm font-bold text-brand-dark mb-1">{title}</h3>
      <p className="text-xs text-neutral-muted max-w-[180px]">{desc}</p>
      {!isLast && (
        <div className="hidden lg:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-brand-light to-transparent" />
      )}
    </div>
  );
}

function AICard({ icon, title, desc }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="card card-hover p-6 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-light/30 rounded-full -translate-y-12 translate-x-12 group-hover:scale-110 transition-transform" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center">
            {icon}
          </div>
          <span className="badge-info">AI Powered</span>
        </div>
        <h3 className="text-base font-bold text-brand-dark mb-2">{title}</h3>
        <p className="text-sm text-neutral-muted">{desc}</p>
      </div>
    </motion.div>
  );
}

function BenefitCard({ icon, title, items }) {
  return (
    <div className="card p-6">
      <div className="w-12 h-12 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-brand-dark mb-3">{title}</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-neutral-muted">
            <CheckCircle2 className="w-4 h-4 text-brand-primary flex-shrink-0 mt-0.5" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="absolute top-0 left-0 right-0 z-20 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-primary flex items-center justify-center">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">AgriSetu</span>
          </div>
          <Link to="/role-selection" className="px-5 py-2 rounded-xl bg-white/10 backdrop-blur-md text-white text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="Indian agriculture field" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-deep/90 via-brand-deep/70 to-brand-deep/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6">
                <span className="w-2 h-2 rounded-full bg-brand-light animate-pulse" />
                <span className="text-xs font-medium text-white/90">AI-Powered AgTech Platform</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 leading-tight">
                AgriSetu
              </h1>
              <p className="text-xl text-white/90 font-semibold mb-2">Sell Smarter. Earn Better.</p>
              <p className="text-base text-white/70 mb-8 max-w-lg">
                AI-powered market intelligence connecting farmers with the right markets and buyers.
              </p>
              <div className="flex flex-wrap gap-3 mb-8">
                <Link to="/farmer/register" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-primary text-white font-semibold text-sm hover:bg-brand-deep transition-all hover:shadow-lg">
                  Get Started as Farmer <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/buyer/register" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 backdrop-blur-md text-white font-semibold text-sm border border-white/20 hover:bg-white/20 transition-all">
                  Join as Buyer
                </Link>
              </div>
              <Link to="/role-selection" className="text-sm text-white/60 hover:text-white transition-colors inline-flex items-center gap-1">
                Explore Platform <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            {/* Floating glass cards */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:flex flex-col gap-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <FloatingCard icon={<TrendingUp className="w-5 h-5 text-brand-primary" />} label="Current Market Price" value="₹2,450/q" delay={0.3} />
                <FloatingCard icon={<BarChart3 className="w-5 h-5 text-brand-primary" />} label="Predicted Price" value="₹2,510/q" delay={0.4} />
                <FloatingCard icon={<Users className="w-5 h-5 text-brand-primary" />} label="Active Buyers" value="18" delay={0.5} />
                <FloatingCard icon={<Wallet className="w-5 h-5 text-brand-primary" />} label="Expected Net Realization" value="₹2.31L" delay={0.6} />
              </div>
              <p className="text-xs text-white/50 text-center mt-2">Demo values for illustration</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How AgriSetu Works */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title text-3xl">How AgriSetu Works</h2>
            <p className="section-subtitle">From crop to sale in six simple steps</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            <HowItWorksStep num="01" title="Add Your Crop" desc="List your harvested crop with quantity and quality." icon={<Package className="w-7 h-7" />} />
            <HowItWorksStep num="02" title="Analyze Quality" desc="AI analyzes visible crop condition from images." icon={<ScanLine className="w-7 h-7" />} />
            <HowItWorksStep num="03" title="Explore Markets" desc="Compare prices, demand and net realization." icon={<BarChart3 className="w-7 h-7" />} />
            <HowItWorksStep num="04" title="Find Buyers" desc="Discover buyers matched to your crop." icon={<Users className="w-7 h-7" />} />
            <HowItWorksStep num="05" title="Offer & Negotiate" desc="Send offers and negotiate two-way." icon={<Handshake className="w-7 h-7" />} />
            <HowItWorksStep num="06" title="Sell" desc="Confirm the deal and track the transaction." icon={<CheckCircle2 className="w-7 h-7" />} isLast />
          </div>
        </div>
      </section>

      {/* AI Intelligence */}
      <section className="py-20 px-6 bg-brand-verylight">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title text-3xl">AI Intelligence</h2>
            <p className="section-subtitle">Four intelligent models powering smarter selling decisions</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <AICard icon={<ScanLine className="w-6 h-6" />} title="Crop Quality Analysis" desc="Analyze the visible condition of crop images using AI." />
            <AICard icon={<TrendingUp className="w-6 h-6" />} title="Market Price Prediction" desc="Understand current and predicted market prices." />
            <AICard icon={<Users className="w-6 h-6" />} title="Buyer Demand Prediction" desc="Understand active buyer demand and demand trends." />
            <AICard icon={<Target className="w-6 h-6" />} title="Buyer Matching" desc="Find buyers whose crop, quantity, quality and requirements match." />
          </div>
        </div>
      </section>

      {/* Market Intelligence */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="section-title text-3xl mb-4">Market Intelligence</h2>
              <p className="text-neutral-muted mb-6">
                Don't just chase the highest price. AgriSetu compares markets by expected net realization —
                factoring in transport, storage, and selling constraints — so you know where you truly earn more.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-brand-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-brand-dark">Price & Prediction</h4>
                    <p className="text-sm text-neutral-muted">Current and predicted prices across multiple markets.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                    <Truck className="w-5 h-5 text-brand-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-brand-dark">Cost-Aware Comparison</h4>
                    <p className="text-sm text-neutral-muted">Transport, storage and other costs factored in automatically.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center flex-shrink-0">
                    <Wallet className="w-5 h-5 text-brand-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-brand-dark">Expected Net Realization</h4>
                    <p className="text-sm text-neutral-muted">The real number that matters — what you actually take home.</p>
                  </div>
                </div>
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="card p-6"
            >
              <img src={VEG_IMG} alt="Fresh vegetables at market" className="rounded-xl w-full h-64 object-cover mb-4" />
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-gray-50 text-center">
                  <p className="text-xs text-neutral-muted">Pune</p>
                  <p className="font-bold text-brand-dark">₹2,300</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 text-center">
                  <p className="text-xs text-neutral-muted">Nashik</p>
                  <p className="font-bold text-brand-dark">₹2,450</p>
                </div>
                <div className="p-3 rounded-xl bg-brand-light text-center">
                  <p className="text-xs text-brand-deep/70">Mumbai</p>
                  <p className="font-bold text-brand-deep">₹2,500</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Farmer-Buyer Marketplace */}
      <section className="py-20 px-6 bg-brand-verylight">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1"
            >
              <img src={TECH_IMG} alt="Farmer using technology" className="rounded-2xl w-full h-80 object-cover shadow-card" />
            </motion.div>
            <div className="order-1 lg:order-2">
              <h2 className="section-title text-3xl mb-4">Farmer-Buyer Marketplace</h2>
              <p className="text-neutral-muted mb-6">
                A two-way marketplace where farmers and buyers find each other, make offers, negotiate,
                and close deals — all in one place.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="card p-4">
                  <Handshake className="w-8 h-8 text-brand-primary mb-2" />
                  <h4 className="text-sm font-bold text-brand-dark">Two-Way Offers</h4>
                  <p className="text-xs text-neutral-muted">Both farmers and buyers can initiate offers.</p>
                </div>
                <div className="card p-4">
                  <ArrowRight className="w-8 h-8 text-brand-primary mb-2" />
                  <h4 className="text-sm font-bold text-brand-dark">Negotiation</h4>
                  <p className="text-xs text-neutral-muted">Counter-offer until both sides agree.</p>
                </div>
                <div className="card p-4">
                  <Bell className="w-8 h-8 text-brand-primary mb-2" />
                  <h4 className="text-sm font-bold text-brand-dark">Notifications</h4>
                  <p className="text-xs text-neutral-muted">Stay updated on every activity.</p>
                </div>
                <div className="card p-4">
                  <Shield className="w-8 h-8 text-brand-primary mb-2" />
                  <h4 className="text-sm font-bold text-brand-dark">Transactions</h4>
                  <p className="text-xs text-neutral-muted">Track every deal from offer to delivery.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title text-3xl">Benefits</h2>
            <p className="section-subtitle">Designed for both sides of the marketplace</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <BenefitCard
              icon={<Sprout className="w-6 h-6" />}
              title="Benefits for Farmers"
              items={[
                'Understand where, when and to whom to sell',
                'Compare expected net realization, not just price',
                'AI crop quality analysis from photos',
                'Discover verified buyers matching your crop',
                'Two-way negotiation with counter-offers',
                'Track every transaction to completion',
              ]}
            />
            <BenefitCard
              icon={<Package className="w-6 h-6" />}
              title="Benefits for Buyers"
              items={[
                'Discover available crop lots near you',
                'Post requirements and get matched',
                'View visual quality before buying',
                'Make offers and negotiate directly',
                'Verified farmer profiles and ratings',
                'Track purchases from offer to delivery',
              ]}
            />
          </div>
        </div>
      </section>

      {/* Trust & Transparency */}
      <section className="py-20 px-6 bg-brand-verylight">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title text-3xl">Trust & Transparency</h2>
            <p className="section-subtitle">Built on honesty and clear information</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-brand-light text-brand-primary flex items-center justify-center mx-auto mb-4">
                <Shield className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-brand-dark mb-2">Verified Profiles</h3>
              <p className="text-sm text-neutral-muted">Buyers and farmers are verified for trust and safety.</p>
            </div>
            <div className="card p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-brand-light text-brand-primary flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-brand-dark mb-2">Selling Constraints</h3>
              <p className="text-sm text-neutral-muted">We respect your deadlines. No assumption of indefinite waiting.</p>
            </div>
            <div className="card p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-brand-light text-brand-primary flex items-center justify-center mx-auto mb-4">
                <Star className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-brand-dark mb-2">AI Insights, Not Orders</h3>
              <p className="text-sm text-neutral-muted">We provide insights. The final decision is always yours.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="card p-12 bg-gradient-to-br from-brand-deep to-brand-primary text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
            <div className="relative">
              <h2 className="text-3xl font-bold mb-3">Ready to Sell Smarter?</h2>
              <p className="text-white/80 mb-8 max-w-lg mx-auto">
                Join AgriSetu today and discover the right markets and buyers for your crops.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/farmer/register" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-brand-deep font-semibold text-sm hover:bg-white/90 transition-all">
                  Get Started as Farmer <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/buyer/register" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 backdrop-blur-md text-white font-semibold text-sm border border-white/20 hover:bg-white/20 transition-all">
                  Join as Buyer
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
