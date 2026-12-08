import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useApp } from '../../context/AppContext';
import { useState } from 'react';

export default function FarmerLogin() {
  const { login, showToast } = useApp();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const res = await login('farmer', form);
    setIsSubmitting(false);

    if (res.success) {
      showToast('Welcome back, Farmer!', 'success');
      navigate('/farmer/dashboard');
    } else {
      showToast(res.message || 'Login failed', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-brand-verylight flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-brand-deep">AgriSetu</span>
        </Link>

        <div className="card p-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-brand-light flex items-center justify-center mx-auto mb-3">
              <Sprout className="w-7 h-7 text-brand-primary" />
            </div>
            <h1 className="text-2xl font-bold text-brand-dark">Welcome, Farmer</h1>
            <p className="text-sm text-neutral-muted">Sign in to your AgriSetu account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email / Mobile"
              icon={Mail}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="farmer@agrisetu.demo"
              error={errors.email}
            />
            <Input
              label="Password"
              type="password"
              icon={Lock}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter password"
              error={errors.password}
            />
            <Button
              type="submit"
              variant="primary"
              className="w-full"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                </>
              ) : (
                <>
                  Login as Farmer <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm">
            <Link to="/farmer/register" className="block text-brand-primary hover:underline font-medium">
              Create Farmer Account
            </Link>
            <Link to="/buyer/login" className="block text-neutral-muted hover:text-brand-dark">
              Login as Buyer
            </Link>
            <button className="block text-neutral-muted hover:text-brand-dark w-full">
              Forgot Password
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-neutral-muted mt-4">
          Sign in with the email/mobile and password used to create your account.
        </p>
      </motion.div>
    </div>
  );
}
