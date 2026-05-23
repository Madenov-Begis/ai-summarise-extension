import type { SubscriptionPlan } from '../../shared';

interface HeaderProps {
  plan?: SubscriptionPlan;
  onLogout: () => void;
}

export function Header({ plan = 'free', onLogout }: HeaderProps) {
  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);
  const badgeClass = `plan-badge plan-badge--${plan}`;

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <span className="logo-icon">✨</span>
          <span className="logo-text">AI Companion</span>
        </div>
        <div className="header-actions">
          <span className={badgeClass}>{planLabel}</span>
          <button className="logout-btn" onClick={onLogout} title="Sign out">
            ↪
          </button>
        </div>
      </div>
    </header>
  );
}
