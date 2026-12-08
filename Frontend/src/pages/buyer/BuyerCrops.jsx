import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../../components/common/SearchBar';
import FilterPanel from '../../components/common/FilterPanel';
import AvailableCropCard from '../../components/buyer/AvailableCropCard';
import EmptyState from '../../components/common/EmptyState';
import OfferModal from '../../components/marketplace/OfferModal';
import { useApp } from '../../context/AppContext';
import { crops, locations } from '../../data/mockData';
import { Package, Loader2 } from 'lucide-react';

export default function BuyerCrops() {
  const navigate = useNavigate();
  const { cropLots, fetchPublishedCropLots, offers, user } = useApp();
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({ crop: '', quantity: '', quality: '', location: '', distance: '', availableDate: '', price: '' });
  const [offerTarget, setOfferTarget] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCrops = async () => {
      setIsLoading(true);
      await fetchPublishedCropLots();
      setIsLoading(false);
    };
    loadCrops();
  }, [fetchPublishedCropLots]);

  const filtered = cropLots.filter((c) => {
    // Only show published lots
    if (c.status !== 'published') return false;

    // Hide lots for which the current buyer has already sent an offer.
    const currentUserId = String(user?._id || user?.id || '');
    const hasExistingOffer = offers.some(
      (o) =>
        String(o.cropLotId || '') === String(c._id || '') &&
        String(o.fromId || '') === currentUserId
    );
    if (hasExistingOffer) return false;
    
    if (search && 
        !c.crop.toLowerCase().includes(search.toLowerCase()) && 
        !c.farmer?.fullName?.toLowerCase().includes(search.toLowerCase()) && 
        !c.location.toLowerCase().includes(search.toLowerCase())) return false;
    
    if (filters.crop && c.crop !== filters.crop) return false;
    if (filters.quality && c.quality !== filters.quality) return false;
    if (filters.location && !c.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin mx-auto mb-4" />
          <p className="text-brand-dark font-medium">Discovering available crops...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Find Crops</h1>
        <p className="section-subtitle">Discover available crop lots from farmers</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search crop, farmer, or location..." />
        </div>
        <FilterPanel
          isOpen={filtersOpen}
          onToggle={() => setFiltersOpen(!filtersOpen)}
          filters={[
            { key: 'crop', label: 'Crop', value: filters.crop, type: 'select', options: crops.map(c => c.name) },
            { key: 'quality', label: 'Quality', value: filters.quality, type: 'select', options: ['Grade A', 'Grade B'] },
            { key: 'location', label: 'Location', value: filters.location, type: 'select', options: locations.map(l => l.city) },
            { key: 'distance', label: 'Max Distance', value: filters.distance, type: 'text', placeholder: 'km' },
            { key: 'availableDate', label: 'Available Date', value: filters.availableDate, type: 'text', placeholder: 'date' },
            { key: 'price', label: 'Max Price', value: filters.price, type: 'text', placeholder: '₹/q' },
          ]}
          onFilterChange={(key, val) => setFilters({ ...filters, [key]: val })}
          onReset={() => setFilters({ crop: '', quantity: '', quality: '', location: '', distance: '', availableDate: '', price: '' })}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Package} title="No crops found" message="Try adjusting your filters or search query." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((crop) => (
            <AvailableCropCard
              key={crop._id}
              crop={crop}
              onView={(c) => navigate(`/buyer/crops/${c._id}`)}
              onMakeOffer={(c) => setOfferTarget(c)}
            />
          ))}
        </div>
      )}

      <OfferModal
        isOpen={!!offerTarget}
        onClose={() => setOfferTarget(null)}
        toName={offerTarget?.farmerName || offerTarget?.farmer?.fullName}
        toId={offerTarget?.farmerId || offerTarget?.farmer?._id}
        cropLotId={offerTarget?._id}
        crop={offerTarget?.crop}
        quantity={offerTarget?.quantity}
        unit={offerTarget?.unit}
        quality={offerTarget?.quality}
        pricePerQuintal={offerTarget?.indicativePrice}
        role="buyer"
      />
    </div>
  );
}
