import type { SubscriptionPlan } from '../../shared';

interface UsageFooterProps {
  dailyRequests: number;
  dailyLimit: number;
  plan: SubscriptionPlan;
}

export function UsageFooter({ dailyRequests, dailyLimit, plan }: UsageFooterProps) {
  const percentage = dailyLimit > 0 ? Math.min((dailyRequests / dailyLimit) * 100, 100) : 0;

  const barColorClass =
    percentage >= 100 ? 'usage-fill--danger' :
    percentage >= 80 ? 'usage-fill--warning' : '';

  const handleUpgrade = async () => {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'CREATE_CHECKOUT_SESSION',
        payload: { plan: plan === 'free' ? 'personal' : 'pro' },
      });

      if (response.success && response.url) {
        chrome.tabs.create({ url: response.url });
      } else {
        console.error('Checkout error:', response.error);
      }
    } catch (err) {
      console.error('Failed to create checkout:', err);
    }
  };

  return (
    <footer className="footer">
      <div className="usage">
        <span className="usage-text">
          {dailyRequests} / {dailyLimit} requests today
        </span>
        <div className="usage-bar">
          <div
            className={`usage-fill ${barColorClass}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      {plan !== 'pro' && (
        <button className="upgrade-btn" onClick={handleUpgrade}>
          ⚡ Upgrade to {plan === 'free' ? 'Personal' : 'Pro'}
        </button>
      )}
    </footer>
  );
}
