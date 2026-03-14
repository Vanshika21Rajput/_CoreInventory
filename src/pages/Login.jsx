/**
 * @module Login
 * @description Login page with Login ID + Password fields, validation, and links to Signup/Forgot Password.
 * Per Excalidraw: shows "Invalid Login Id or Password" on credential mismatch.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBox, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Login() {
  useDocumentTitle('Login');
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Handles form submission with validation. */
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!loginId.trim() || !password) {
      setError('Please enter your Login ID and Password.');
      return;
    }

    setLoading(true);
    // Simulate slight async delay for UX
    await new Promise(r => setTimeout(r, 300));
    const result = await login(loginId.trim(), password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon" aria-hidden="true"><FiBox /></div>
          <span className="logo-text">CoreInventory</span>
        </div>

        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Sign in to your account</p>

        {error && (
          <div
            role="alert"
            style={{
              background: 'var(--color-danger-bg)',
              color: 'var(--color-danger)',
              padding: '0.6rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--font-sm)',
              marginBottom: 'var(--space-lg)',
              border: '1px solid rgba(239,68,68,0.2)',
            }}
          >
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-id" className="form-label">Login ID</label>
            <input
              id="login-id"
              type="text"
              className="form-input"
              placeholder="Enter your Login ID"
              value={loginId}
              onChange={e => setLoginId(e.target.value)}
              autoComplete="username"
              autoFocus
              aria-required="true"
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-required="true"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                }}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {loading ? 'Signing in...' : 'SIGN IN'}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/forgot-password">Forget Password?</Link>
          <span className="auth-divider">|</span>
          <Link to="/signup">Sign Up</Link>
        </div>
      </div>
    </div>
  );
}
