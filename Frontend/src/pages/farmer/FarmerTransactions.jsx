import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Receipt } from 'lucide-react';
import Badge from '../../components/common/Badge';
import TransactionTimeline from '../../components/marketplace/TransactionTimeline';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../context/AppContext';

export default function FarmerTransactions() {
  const { transactions } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Transactions</h1>
        <p className="section-subtitle">Track your deals from offer to delivery</p>
      </div>

      {transactions.length === 0 ? (
        <EmptyState icon={Receipt} title="No transactions yet" message="Completed deals will appear here." />
      ) : (
        <div className="space-y-4">
          {transactions.map((t) => (
            <div key={t.id} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-brand-dark">ORDER #{t.id}</h3>
                    <Badge variant={t.status === 'Completed' ? 'success' : t.status === 'Transportation' ? 'info' : 'warning'}>
                      {t.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-neutral-muted mt-0.5">
                    {t.crop} &middot; {t.quantity} {t.unit} &middot; {t.quality} &middot; ₹{t.pricePerQuintal}/q
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-neutral-muted">Total Value</p>
                  <p className="text-lg font-bold text-brand-primary">₹{t.totalValue.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-neutral-muted">Buyer</p>
                  <p className="text-sm font-semibold text-brand-dark">{t.buyerName}</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-neutral-muted">Delivery Location</p>
                  <p className="text-sm font-semibold text-brand-dark">{t.deliveryLocation}</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-neutral-muted">Date</p>
                  <p className="text-sm font-semibold text-brand-dark">{t.date}</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-neutral-muted">Price</p>
                  <p className="text-sm font-semibold text-brand-dark">₹{t.pricePerQuintal}/q</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50">
                <h4 className="text-sm font-bold text-brand-dark mb-4">Transaction Timeline</h4>
                <TransactionTimeline timeline={t.timeline} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
