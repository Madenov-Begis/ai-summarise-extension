import type { AIAction, SubscriptionPlan } from '../../shared';

interface ActionButtonsProps {
  onAction: (action: AIAction) => void;
  isLoading: boolean;
  userPlan: SubscriptionPlan;
}

const PLAN_ACCESS: Record<SubscriptionPlan, AIAction[]> = {
  free: ['summarize'],
  personal: ['summarize', 'explain', 'translate'],
  pro: ['summarize', 'explain', 'translate', 'extract'],
};

const actions: { action: AIAction; label: string; icon: string; minPlan: string }[] = [
  { action: 'summarize', label: 'Summarize', icon: '📝', minPlan: 'Free' },
  { action: 'explain', label: 'Explain', icon: '💡', minPlan: 'Personal' },
  { action: 'extract', label: 'Key Points', icon: '🎯', minPlan: 'Pro' },
  { action: 'translate', label: 'Translate', icon: '🌍', minPlan: 'Personal' },
];

export function ActionButtons({ onAction, isLoading, userPlan }: ActionButtonsProps) {
  const allowedActions = PLAN_ACCESS[userPlan] || PLAN_ACCESS.free;

  return (
    <div className="actions">
      {actions.map(({ action, label, icon, minPlan }) => {
        const isLocked = !allowedActions.includes(action);

        return (
          <button
            key={action}
            className={`action-btn ${isLocked ? 'action-btn--locked' : ''}`}
            onClick={() => !isLocked && onAction(action)}
            disabled={isLoading || isLocked}
            title={isLocked ? `Upgrade to ${minPlan} to unlock` : label}
          >
            <span className="action-icon">{icon}</span>
            <span className="action-label">{label}</span>
            {isLocked && <span className="lock-badge">🔒 {minPlan}</span>}
          </button>
        );
      })}
    </div>
  );
}
