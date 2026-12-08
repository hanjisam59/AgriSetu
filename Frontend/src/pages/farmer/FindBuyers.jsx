import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../../components/common/SearchBar';
import FilterPanel from '../../components/common/FilterPanel';
import BuyerCard from '../../components/farmer/BuyerCard';
import EmptyState from '../../components/common/EmptyState';
import OfferModal from '../../components/marketplace/OfferModal';
import { useApp } from '../../context/AppContext';
import { Users } from 'lucide-react';
import api from '../../services/api';

export default function FindBuyers() {
  const navigate = useNavigate();
  const { requirements, activeRequirements, fetchActiveRequirements, cropLots, user } = useApp();
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    crop: '',
    quantity: '',
    quality: '',
    location: '',
    distance: '',
    requiredBy: '',
    price: '',
  });
  const [offerTarget, setOfferTarget] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [commodityOptions, setCommodityOptions] = useState([]);

  useEffect(() => {
    setIsLoading(true);
    fetchActiveRequirements().finally(() => setIsLoading(false));

    // Load actual commodity names for filter dropdown
    api.get('/mandi/commodities')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setCommodityOptions(res.data.data);
        }
      })
      .catch(() => {});
  }, [fetchActiveRequirements]);

  const reqList = activeRequirements || requirements || [];

  // Match against the authenticated farmer's published crop lots
  const publishedLots = (cropLots || []).filter(
    (c) => c.status === 'published' || c.status === 'active'
  );

  const buyersWithReq = reqList.map((req) => {
    const buyer = req.buyer || {};
    const buyerCrop = (req.crop || '').toLowerCase().trim();

    // Check if farmer has a matching lot
    const matchingLot = publishedLots.find(
      (l) => (l.crop || '').toLowerCase().trim() === buyerCrop
    );

    let matchScore = null;
    if (matchingLot) {
      matchScore = 60; // 60% base for matching crop
      // Quality match
      const reqGrade = (req.qualityGrade || req.quality || '').toLowerCase();
      const lotGrade = (matchingLot.quality || '').toLowerCase();
      if (lotGrade && reqGrade && lotGrade.includes(reqGrade)) {
        matchScore += 20;
      } else {
        matchScore += 10;
      }
      // Quantity check
      if (Number(matchingLot.quantity) >= Number(req.quantity)) {
        matchScore += 20;
      } else {
        matchScore += 10;
      }
    }

    const locationText =
      req.deliveryLocation?.district ||
      req.deliveryLocation?.state ||
      buyer.businessLocation ||
      buyer.district ||
      'Maharashtra';

    const deadlineText = req.deliveryDeadline
      ? new Date(req.deliveryDeadline).toLocaleDateString('en-IN')
      : req.requiredBy || 'Immediate';

    return {
      _id: req._id,
      buyerId: buyer._id || buyer.id || req.buyer,
      name: buyer.businessName || buyer.fullName || 'Registered Buyer',
      buyerType: buyer.buyerType || 'Agri Buyer',
      type: buyer.buyerType || 'Agri Buyer',
      isVerified: buyer.isVerified ?? false,
      crop: req.crop,
      quantity: req.quantity,
      unit: req.unit || 'tonnes',
      quality: req.qualityGrade || req.quality || 'Grade A',
      targetPrice: req.targetPrice,
      requiredBy: deadlineText,
      location: locationText,
      suitability: matchScore,
    };
  });

  const filtered = buyersWithReq.filter((b) => {
    if (
      search &&
      !b.name.toLowerCase().includes(search.toLowerCase()) &&
      !b.crop?.toLowerCase().includes(search.toLowerCase()) &&
      !b.location.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }

    if (filters.crop && b.crop?.toLowerCase() !== filters.crop.toLowerCase()) return false;
    if (filters.quality && !b.quality?.toLowerCase().includes(filters.quality.toLowerCase())) return false;
    if (filters.location && !b.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    if (filters.price && Number(b.targetPrice) < Number(filters.price)) return false;
    return true;
  });

  const filterCrops = commodityOptions.length > 0 ? commodityOptions : ['Wheat', 'Soyabean', 'Gram', 'Onion', 'Cotton', 'Maize', 'Paddy'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Find Buyers</h1>
        <p className="section-subtitle">
          Discover verified buyers with active purchase requirements matching your crop and quality.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by buyer name, crop, or district..." />
        </div>
        <FilterPanel
          isOpen={filtersOpen}
          onToggle={() => setFiltersOpen(!filtersOpen)}
          filters={[
            { key: 'crop', label: 'Crop', value: filters.crop, type: 'select', options: filterCrops },
            { key: 'quality', label: 'Quality', value: filters.quality, type: 'select', options: ['Grade A', 'Grade B', 'FAQ'] },
            { key: 'location', label: 'District', value: filters.location, type: 'text', placeholder: 'e.g. Pune, Nashik' },
            { key: 'price', label: 'Min Target Price', value: filters.price, type: 'text', placeholder: '₹/q' },
          ]}
          onFilterChange={(key, val) => setFilters({ ...filters, [key]: val })}
          onReset={() => setFilters({ crop: '', quantity: '', quality: '', location: '', distance: '', requiredBy: '', price: '' })}
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching buyers found"
          message="No active buyer requirements match your search criteria. Try clearing filters."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((buyer) => (
            <BuyerCard
              key={buyer._id || buyer.buyerId}
              buyer={buyer}
              onView={(b) => navigate(`/farmer/buyers/${b.buyerId}`)}
              onSendOffer={(b) => setOfferTarget(b)}
            />
          ))}
        </div>
      )}

      <OfferModal
        isOpen={!!offerTarget}
        onClose={() => setOfferTarget(null)}
        toName={offerTarget?.name}
        toId={offerTarget?.buyerId}
        crop={offerTarget?.crop}
        quantity={offerTarget?.quantity}
        unit={offerTarget?.unit}
        quality={offerTarget?.quality}
        pricePerQuintal={offerTarget?.targetPrice}
        role="farmer"
      />
    </div>
  );
}
