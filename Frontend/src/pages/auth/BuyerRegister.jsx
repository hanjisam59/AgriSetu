
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, ArrowRight, Loader2 } from 'lucide-react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { useApp } from '../../context/AppContext';
import { useState } from 'react';

export default function BuyerRegister() {
  const { signup, showToast } = useApp();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    businessName: '',
    contactPerson: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    businessLocation: '',
    district: '',
    buyerType: 'Retailer',
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};

    if (!form.businessName.trim())
      e.businessName = 'Business name is required';

    if (!form.contactPerson.trim())
      e.contactPerson = 'Contact person is required';

    if (!/^[6-9]\d{9}$/.test(form.mobile.trim()))
      e.mobile = 'Enter a valid 10-digit Indian mobile number';

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      e.email = 'Enter a valid email';

    if (form.password.length < 8)
      e.password = 'Minimum 8 characters required';

    if (form.password !== form.confirmPassword)
      e.confirmPassword = 'Passwords do not match';

    if (!form.businessLocation.trim())
      e.businessLocation = 'Business location is required';

    if (!form.district.trim())
      e.district = 'District is required';

    if (
      !['Retailer', 'Wholesaler', 'Processor', 'Exporter', 'Distributor']
        .includes(form.buyerType)
    ) {
      e.buyerType = 'Select a valid buyer type';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const res = await signup('buyer', form);
    setIsSubmitting(false);

    if (res.success) {
      showToast('Buyer account created successfully!', 'success');
      navigate('/buyer/dashboard');
    } else {
      showToast(res.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-brand-verylight flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-brand-deep">AgriSetu</span>
        </Link>

        <div className="card p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-brand-dark">
              Create Buyer Account
            </h1>
            <p className="text-sm text-neutral-muted">
              Join AgriSetu as a buyer
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Business / Buyer Name"
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                error={errors.businessName}
                placeholder="ABC Foods Pvt Ltd"
              />
              <Input
                label="Contact Person"
                value={form.contactPerson}
                onChange={(e) =>
                  setForm({ ...form, contactPerson: e.target.value })
                }
                error={errors.contactPerson}
                placeholder="Mahesh Kulkarni"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Mobile"
                value={form.mobile}
                onChange={(e) =>
                  setForm({ ...form, mobile: e.target.value })
                }
                error={errors.mobile}
                placeholder="9818002233"
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                error={errors.email}
                placeholder="buyer@agrisetu.demo"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                error={errors.password}
                placeholder="Min 8 characters"
              />
              <Input
                label="Confirm Password"
                type="password"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                error={errors.confirmPassword}
                placeholder="Re-enter password"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Business Location"
                value={form.businessLocation}
                onChange={(e) =>
                  setForm({ ...form, businessLocation: e.target.value })
                }
                error={errors.businessLocation}
                placeholder="Pune"
              />
              <Input
                label="District"
                value={form.district}
                onChange={(e) =>
                  setForm({ ...form, district: e.target.value })
                }
                error={errors.district}
                placeholder="Enter district"
              />
            </div>

            <Select
              label="Buyer Type"
              value={form.buyerType}
              onChange={(e) =>
                setForm({ ...form, buyerType: e.target.value })
              }
              options={[
                'Retailer',
                'Wholesaler',
                'Processor',
                'Exporter',
                'Distributor',
              ]}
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
                  Create Account <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm space-y-2">
            <Link
              to="/buyer/login"
              className="block text-brand-primary hover:underline font-medium"
            >
              Already have an account? Login
            </Link>
            <Link
              to="/farmer/register"
              className="block text-neutral-muted hover:text-brand-dark"
            >
              Register as Farmer
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
