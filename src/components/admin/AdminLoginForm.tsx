'use client';

import { useState, type FormEvent } from 'react';

export function AdminLoginForm({
  adminConfigured,
  dbConfigured,
  onLoggedIn,
}: {
  adminConfigured: boolean;
  dbConfigured: boolean;
  onLoggedIn: (username: string) => void;
}) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        onLoggedIn(data.username);
      } else {
        setError(data.error || 'Login failed.');
      }
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div className="admin-brand-title" style={{ color: '#2b2b2b' }}>
            GLORE AESTHETIC
          </div>
          <div className="admin-brand-sub" style={{ color: '#9a705d' }}>
            Admin Panel
          </div>
        </div>

        {!adminConfigured && (
          <div className="admin-alert admin-alert-err">
            <strong>Setup needed:</strong> Set <code>ADMIN_PASSWORD</code> in <code>.env.local</code>{' '}
            (see <code>.env.example</code>) to enable sign-in.
          </div>
        )}

        {!dbConfigured && (
          <div className="admin-alert admin-alert-err">
            <strong>MySQL not configured:</strong> Set <code>MYSQL_*</code> or{' '}
            <code>DATABASE_URL</code> in <code>.env.local</code> to persist blogs, SEO, and scripts.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="admin-field">
            <label htmlFor="admin-user">Username</label>
            <input
              id="admin-user"
              type="text"
              className="admin-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="admin-pass">Password</label>
            <input
              id="admin-pass"
              type="password"
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="admin-alert admin-alert-err">{error}</div>}

          <button
            type="submit"
            disabled={loading || !adminConfigured}
            className="admin-btn admin-btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '6px' }}
          >
            {loading ? 'Signing In…' : 'Sign In to Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
