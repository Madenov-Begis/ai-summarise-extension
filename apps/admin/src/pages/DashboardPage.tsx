import { useState, useEffect } from 'react';
import { api, type DashboardStats } from '../api';

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getStats()
      .then(setStats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader">Loading...</div>;
  if (error) return <div className="page-error">❌ {error}</div>;
  if (!stats) return null;

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card stat-card--primary">
          <div className="stat-value">{stats.users.total}</div>
          <div className="stat-label">Total Users</div>
          <div className="stat-breakdown">
            <span className="tag tag--muted">{stats.users.free} Free</span>
            <span className="tag tag--blue">{stats.users.personal} Personal</span>
            <span className="tag tag--purple">{stats.users.pro} Pro</span>
          </div>
        </div>

        <div className="stat-card stat-card--green">
          <div className="stat-value">${stats.revenue.mrr}</div>
          <div className="stat-label">Monthly Revenue (MRR)</div>
          <div className="stat-detail">{stats.revenue.activeSubscriptions} active subscriptions</div>
        </div>

        <div className="stat-card stat-card--orange">
          <div className="stat-value">{stats.requests.today}</div>
          <div className="stat-label">Requests Today</div>
          <div className="stat-detail">{stats.requests.month.toLocaleString()} this month</div>
        </div>

        <div className="stat-card stat-card--cyan">
          <div className="stat-value">{stats.tokens.toLocaleString()}</div>
          <div className="stat-label">Total Tokens Used</div>
        </div>
      </div>
    </div>
  );
}
