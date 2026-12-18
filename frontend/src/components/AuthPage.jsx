import { useState } from 'react';
import { Activity, HelpCircle } from 'lucide-react';
import { login, register } from '../api/auth';
import { PUBLIC_ROLES } from '../constants';
import { WalkthroughModal } from './WalkthroughModal';

export function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Developer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTour, setShowTour] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await login({ email, password })
          : await register({ name, email, password, role });
      onAuthenticated(res.data);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand" style={{ justifyContent: 'center', padding: 0 }}>
            <span className="brand-mark"><Activity size={17} /></span>
            <span>OpsPulse</span>
          </div>
          <h1>{mode === 'login' ? 'Sign in to OpsPulse' : 'Create your account'}</h1>
          <p className="muted">
            {mode === 'login'
              ? 'Incident Response & Reliability Intelligence'
              : 'Join your engineering workspace'}
          </p>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          {mode === 'register' && (
            <>
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  minLength={2}
                  required
                />
              </label>
              <label className="field">
                <span>Engineering Role</span>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  {PUBLIC_ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          <label className="field">
            <span>Work Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button type="button" className="link-btn" onClick={() => { setMode('register'); setError(''); }}>
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type="button" className="link-btn" onClick={() => { setMode('login'); setError(''); }}>
                Sign in
              </button>
            </>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: '0.85rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowTour(true)}>
            <HelpCircle size={14} /> How OpsPulse Works
          </button>
        </div>
      </div>
      {showTour && <WalkthroughModal onClose={() => setShowTour(false)} />}
    </div>
  );
}
