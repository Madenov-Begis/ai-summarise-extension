import { useState } from 'react';
import { setAdminSecret } from '../api';

export function LoginPage() {
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secret.trim()) {
      setError('Enter admin secret');
      return;
    }
    setAdminSecret(secret.trim());
    window.location.reload();
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <span className="login-icon">🔐</span>
          <h1>Admin Panel</h1>
          <p>AI Web Companion</p>
        </div>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            className="input"
            placeholder="Admin Secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            autoFocus
          />
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn btn-primary btn-full">
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}
