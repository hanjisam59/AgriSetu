import { Receipt } from 'lucide-react';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../context/AppContext';

export default function BuyerPurchases() {
  const { purchases } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Purchases</h1>
        <p className="section-subtitle">Track your crop purchases</p>
      </div>

      {purchases.length === 0 ? (
        <EmptyState icon={Receipt} title="No purchases yet" message="Your purchase history will appear here." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-neutral-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Order ID</th>
                  <th className="px-4 py-3 text-left font-medium">Crop</th>
                  <th className="px-4 py-3 text-left font-medium">Quantity</th>
                  <th className="px-4 py-3 text-left font-medium">Quality</th>
                  <th className="px-4 py-3 text-left font-medium">Farmer</th>
                  <th className="px-4 py-3 text-left font-medium">Price</th>
                  <th className="px-4 py-3 text-left font-medium">Total</th>
                  <th className="px-4 py-3 text-left font-medium">Delivery</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {purchases.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-semibold text-brand-dark">#{p.id}</td>
                    <td className="px-4 py-3">{p.crop}</td>
                    <td className="px-4 py-3">{p.quantity} {p.unit}</td>
                    <td className="px-4 py-3">{p.quality}</td>
                    <td className="px-4 py-3">{p.farmerName}</td>
                    <td className="px-4 py-3">₹{p.pricePerQuintal}/q</td>
                    <td className="px-4 py-3 font-semibold text-brand-dark">₹{p.total.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">{p.delivery}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.status === 'Delivered' ? 'success' : p.status === 'In Transit' ? 'info' : 'warning'}>
                        {p.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
