import type { AIAction } from '../../shared';

interface ActionButtonsProps {
  onAction: (action: AIAction) => void;
  isLoading: boolean;
}

const actions: { action: AIAction; label: string; icon: string; pro?: boolean }[] = [
  { action: 'summarize', label: 'Summarize', icon: '📝' },
  { action: 'explain', label: 'Explain', icon: '💡', pro: true },
  { action: 'extract', label: 'Key Points', icon: '🎯', pro: true },
  { action: 'translate', label: 'Translate', icon: '🌍', pro: true },
];

export function ActionButtons({ onAction, isLoading }: ActionButtonsProps) {
  return (
    <div className="actions">
      {actions.map(({ action, label, icon, pro }) => (
        <button
          key={action}
          className={`action-btn ${pro ? 'action-btn--pro' : ''}`}
          onClick={() => onAction(action)}
          disabled={isLoading}
        >
          <span className="action-icon">{icon}</span>
          <span className="action-label">{label}</span>
          {pro && <span className="pro-badge">PRO</span>}
        </button>
      ))}
    </div>
  );
}
