import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ToastContainer from './components/common/Toast';
import { Loader2 } from 'lucide-react';

// Public
import LandingPage from './pages/LandingPage';
import RoleSelection from './pages/RoleSelection';
import FarmerLogin from './pages/auth/FarmerLogin';
import FarmerRegister from './pages/auth/FarmerRegister';
import BuyerLogin from './pages/auth/BuyerLogin';
import BuyerRegister from './pages/auth/BuyerRegister';

// Layout
import DashboardLayout from './components/layout/DashboardLayout';
import { farmerSidebarItems, buyerSidebarItems } from './config/sidebarItems';

// Farmer Pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import FarmerCrops from './pages/farmer/FarmerCrops';
import AddCrop from './pages/farmer/AddCrop';
import ProfitCalculator from './pages/farmer/ProfitCalculator';
import AIQuality from './pages/farmer/AIQuality';
import MarketIntelligence from './pages/farmer/MarketIntelligence';
import PricePrediction from './pages/farmer/PricePrediction';
import DemandIntelligence from './pages/farmer/DemandIntelligence';
import FindBuyers from './pages/farmer/FindBuyers';
import BuyerDetails from './pages/farmer/BuyerDetails';
import FarmerOffers from './pages/farmer/FarmerOffers';
import FarmerNotifications from './pages/farmer/FarmerNotifications';
import FarmerTransactions from './pages/farmer/FarmerTransactions';
import FarmerProfile from './pages/farmer/FarmerProfile';
import FarmerSettings from './pages/farmer/FarmerSettings';

// Buyer Pages
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import BuyerCrops from './pages/buyer/BuyerCrops';
import BuyerCropDetails from './pages/buyer/BuyerCropDetails';
import BuyerRequirements from './pages/buyer/BuyerRequirements';
import CreateRequirement from './pages/buyer/CreateRequirement';
import BuyerOffers from './pages/buyer/BuyerOffers';
import BuyerNegotiations from './pages/buyer/BuyerNegotiations';
import BuyerPurchases from './pages/buyer/BuyerPurchases';
import BuyerNotifications from './pages/buyer/BuyerNotifications';
import BuyerProfile from './pages/buyer/BuyerProfile';
import BuyerSettings from './pages/buyer/BuyerSettings';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-verylight">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin mx-auto mb-4" />
          <p className="text-brand-dark font-medium">Loading AgriSetu...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/${role}/login`} replace />;
  }

  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/role-selection" element={<RoleSelection />} />
          <Route path="/farmer/login" element={<FarmerLogin />} />
          <Route path="/farmer/register" element={<FarmerRegister />} />
          <Route path="/buyer/login" element={<BuyerLogin />} />
          <Route path="/buyer/register" element={<BuyerRegister />} />

          {/* Farmer */}
          <Route
            path="/farmer"
            element={
              <ProtectedRoute role="farmer">
                <DashboardLayout items={farmerSidebarItems} role="farmer" />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<FarmerDashboard />} />
            <Route path="crops" element={<FarmerCrops />} />
            <Route path="crops/add" element={<AddCrop />} />
            <Route path="profit-calculator" element={<ProfitCalculator />} />
            <Route path="market-intelligence" element={<MarketIntelligence />} />
            <Route path="price-prediction" element={<PricePrediction />} />
            <Route path="ai-quality" element={<AIQuality />} />
            <Route path="demand" element={<DemandIntelligence />} />
            <Route path="buyers" element={<FindBuyers />} />
            <Route path="buyers/:id" element={<BuyerDetails />} />
            <Route path="offers" element={<FarmerOffers />} />
            <Route path="notifications" element={<FarmerNotifications />} />
            <Route path="transactions" element={<FarmerTransactions />} />
            <Route path="profile" element={<FarmerProfile />} />
            <Route path="settings" element={<FarmerSettings />} />
          </Route>

          {/* Buyer */}
          <Route
            path="/buyer"
            element={
              <ProtectedRoute role="buyer">
                <DashboardLayout items={buyerSidebarItems} role="buyer" />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<BuyerDashboard />} />
            <Route path="crops" element={<BuyerCrops />} />
            <Route path="crops/:id" element={<BuyerCropDetails />} />
            <Route path="requirements" element={<BuyerRequirements />} />
            <Route path="requirements/create" element={<CreateRequirement />} />
            <Route path="offers" element={<BuyerOffers />} />
            <Route path="negotiations" element={<BuyerNegotiations />} />
            <Route path="purchases" element={<BuyerPurchases />} />
            <Route path="notifications" element={<BuyerNotifications />} />
            <Route path="profile" element={<BuyerProfile />} />
            <Route path="settings" element={<BuyerSettings />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
