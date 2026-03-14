/**
 * @module Signup
 * @description Signup page with validation rules per Excalidraw:
 * - Login ID: 6-12 chars, unique
 * - Email: unique, valid format
 * - Password: 8+ chars, upper+lower case, special char
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBox, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth, validateLoginId, validateEmail, validatePassword } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', loginId: '', email: '', password: '', confirmPassword: '', role: 'Inventory Manager' });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  /** Updates a single form field. */
  function updateField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear field error on change
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }

  /** Validates all fields before submission. */
  function validateForm() {
    const errs = {};

    if (!form.name.trim()) errs.name = 'Name is required.';

    const loginErr = validateLoginId(form.loginId);
    if (loginErr) errs.loginId = loginErr;

    const emailErr = validateEmail(form.email);
    if (emailErr) errs.email = emailErr;

    const passErr = validatePassword(form.password);
    if (passErr) errs.password = passErr;

    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGlobalError('');

    if (!validateForm()) return;

    setLoading(true);
    await new Promise(r => setTimeout(r, 300));
    const result = await signup(form);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setGlobalError(result.error);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div className="auth-logo">
          <div className="logo-icon" aria-hidden="true"><FiBox /></div>
          <span className="logo-text">CoreInventory</span>
        </div>

        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join CoreInventory to manage your stock</p>

        {globalError && (
          <div role="alert" style={{
            background: 'var(--color-danger-bg)', color: 'var(--color-danger)',
            padding: '0.6rem 1rem', borderRadius: 'var(--radius-md)',
            fontSize: 'var(--font-sm)', marginBottom: 'var(--space-lg)',
            border: '1px solid rgba(239,68,68,0.2)',
          }}>
            {globalError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="signup-name" className="form-label">Full Name</label>
            <input id="signup-name" type="text" className={`form-input ${errors.name ? 'error' : ''}`}
              placeholder="Enter your name" value={form.name}
              onChange={e => updateField('name', e.target.value)} aria-required="true" autoFocus />
            {errors.name && <span className="form-error" role="alert">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-loginid" className="form-label">Login ID <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(6–12 characters)</span></label>
            <input id="signup-loginid" type="text" className={`form-input ${errors.loginId ? 'error' : ''}`}
              placeholder="Enter Login ID" value={form.loginId}
              onChange={e => updateField('loginId', e.target.value)} aria-required="true" maxLength={12} />
            {errors.loginId && <span className="form-error" role="alert">{errors.loginId}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-email" className="form-label">Email Address</label>
            <input id="signup-email" type="email" className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="Enter Email Id" value={form.email}
              onChange={e => updateField('email', e.target.value)} aria-required="true" />
            {errors.email && <span className="form-error" role="alert">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-password" className="form-label">Password <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(min 8 chars, upper+lower+special)</span></label>
            <div style={{ position: 'relative' }}>
              <input id="signup-password" type={showPassword ? 'text' : 'password'}
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Enter Password" value={form.password}
                onChange={e => updateField('password', e.target.value)} aria-required="true" />
              <button type="button" onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password && <span className="form-error" role="alert">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-confirm" className="form-label">Re-Enter Password</label>
            <input id="signup-confirm" type="password" className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
              placeholder="Re-Enter Password" value={form.confirmPassword}
              onChange={e => updateField('confirmPassword', e.target.value)} aria-required="true" />
            {errors.confirmPassword && <span className="form-error" role="alert">{errors.confirmPassword}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-role" className="form-label">Role</label>
            <select id="signup-role" className="form-select" value={form.role}
              onChange={e => updateField('role', e.target.value)}>
              <option value="Inventory Manager">Inventory Manager</option>
              <option value="Warehouse Staff">Warehouse Staff</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
            style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Creating account...' : 'SIGN UP'}
          </button>
        </form>

        <div className="auth-links" style={{ marginTop: 'var(--space-lg)' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Already have an account?</span>
          <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
