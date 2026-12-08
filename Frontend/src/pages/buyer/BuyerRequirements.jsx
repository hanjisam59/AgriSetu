import { useState, useEffect } from 'react';
import { Plus, Loader2, AlertCircle } from 'lucide-react';
import RequirementCard from '../../components/buyer/RequirementCard';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useApp } from '../../context/AppContext';

export default function BuyerRequirements() {
  const { requirements, fetchMyRequirements, cancelRequirement, showToast } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      const res = await fetchMyRequirements();
      setLoadError(!res.success);
      setIsLoading(false);
    };
    load();
  }, [fetchMyRequirements]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setIsCancelling(true);
    const res = await cancelRequirement(cancelTarget._id || cancelTarget.id);
    setIsCancelling(false);
    setCancelTarget(null);
    if (res.success) {
      showToast('Requirement cancelled', 'success');
    } else {
      showToast(res.message || 'Failed to cancel requirement', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin mx-auto mb-4" />
          <p className="text-brand-dark font-medium">Fetching your requirements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">My Requirements</h1>
          <p className="section-subtitle">Manage your posted crop requirements</p>
        </div>
        <Button to="/buyer/requirements/create" variant="primary">
          <Plus className="w-4 h-4" /> Post Requirement
        </Button>
      </div>

      {loadError && (
        <div className="card p-4 flex items-center gap-3 border-status-error/30">
          <AlertCircle className="w-5 h-5 text-status-error flex-shrink-0" />
          <p className="text-sm text-neutral-muted">
            Could not load your requirements. Please refresh the page or try again.
          </p>
        </div>
      )}

      {requirements.length === 0 ? (
        <EmptyState
          icon={Plus}
          title="No requirements posted"
          message="Post your first requirement to let farmers find you."
          action={<Button to="/buyer/requirements/create" variant="primary"><Plus className="w-4 h-4" /> Post Requirement</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requirements.map((req) => (
            <RequirementCard
              key={req._id || req.id}
              requirement={req}
              onCancel={(r) => setCancelTarget(r)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel Requirement"
        message={`Are you sure you want to cancel the requirement for ${cancelTarget?.crop}?`}
        confirmLabel={isCancelling ? 'Cancelling...' : 'Cancel Requirement'}
      />
    </div>
  );
}
