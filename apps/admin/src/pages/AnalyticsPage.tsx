import { useState, useEffect } from 'react';
import { api, type Analytics } from '../api';

export function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.getAnalytics(days)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [days]);

  if (loading) return <div className="page-loader">Loading...</div>;
  if (error) return <div className="page-error">❌ {error}</div>;
  if (!data) return null;

  const maxRequests = Math.max(...data.daily.map((d) => d.requests), 1);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <div className="period-selector">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              className={`btn btn-ghost ${days === d ? 'btn-active' : ''}`}
              onClick={() => setDays(d)}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Actions Breakdown */}
      <section className="section">
        <h2 className="section-title">Actions Breakdown</h2>
        <div className="action-cards">
          {data.byAction.map((a) => (
            <div key={a.action} className="action-card">
              <div className="action-card-icon">
                {a.action === 'summarize' ? '📝' :
                 a.action === 'explain' ? '💡' :
                 a.action === 'extract' ? '🎯' : '🌍'}
              </div>
              <div className="action-card-info">
                <div className="action-card-name">{a.action}</div>
                <div className="action-card-stats">
                  <span>{a.count} requests</span>
                  <span className="dot">·</span>
                  <span>{a.tokens.toLocaleString()} tokens</span>
                </div>
              </div>
            </div>
          ))}
          {data.byAction.length === 0 && (
            <p className="text-muted">No data for this period</p>
          )}
        </div>
      </section>

      {/* Daily Chart */}
      <section className="section">
        <h2 className="section-title">Daily Requests</h2>
        <div className="chart">
          {data.daily.map((day) => (
            <div key={day.date} className="chart-bar-group">
              <div className="chart-bar-container">
                <div
                  className="chart-bar"
                  style={{ height: `${(day.requests / maxRequests) * 100}%` }}
                >
                  <span className="chart-bar-value">{day.requests}</span>
                </div>
              </div>
              <div className="chart-label">{day.date.slice(5)}</div>
            </div>
          ))}
          {data.daily.length === 0 && (
            <p className="text-muted">No data for this period</p>
          )}
        </div>
      </section>

      {/* Daily Table */}
      <section className="section">
        <h2 className="section-title">Daily Breakdown</h2>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Requests</th>
                <th>Tokens</th>
              </tr>
            </thead>
            <tbody>
              {data.daily.map((day) => (
                <tr key={day.date}>
                  <td>{day.date}</td>
                  <td>{day.requests}</td>
                  <td>{day.tokens.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
