/**
 * @module ForgotPassword
 * @description OTP-based password reset flow:
 * 1. Enter email → send OTP
 * 2. Enter OTP received
 * 3. Set new password
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBox, FiArrowLeft } from 'react-icons/fi';
import { useAuth, validatePassword } from '../context/AuthContext';

export default function ForgotPassword() {
  const { requestPasswordReset, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [sentOtp, setSentOtp] = useState(''); // For demo display
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  /** Step 1: Send OTP to email */
  async function handleSendOtp(e) {
    e.preventDefault();
    setError('');
    if (!email.trim()) { setError('Please enter your email.'); return; }

    const result = await requestPasswordReset(email.trim());
    if (result.success) {
      setSentOtp(result.otp); // Show the OTP in demo mode
      setStep(2);
      setSuccess(`OTP sent! (Demo OTP: ${result.otp})`);
    } else {
      setError(result.error);
    }
  }

  /** Step 2: Verify OTP */
  function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    if (!otp.trim()) { setError('Please enter the OTP.'); return; }
    if (otp.trim() !== sentOtp) { setError('Invalid OTP. Please try again.'); return; }
    setStep(3);
    setSuccess('');
  }

  /** Step 3: Reset password */
  function handleResetPassword(e) {
    e.preventDefault();
    setError('');

    const passErr = validatePassword(newPassword);
    if (passErr) { setError(passErr); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }

    const result = resetPassword(email, sentOtp, newPassword);
    if (result.success) {
      setSuccess('Password reset successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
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

        <h1 className="auth-title">Reset Password</h1>
        <p className="auth-subtitle">
          {step === 1 && 'Enter your email to receive a password reset OTP.'}
          {step === 2 && 'Enter the 6-digit OTP sent to your email.'}
          {step === 3 && 'Set your new password.'}
        </p>

        {error && (
          <div role="alert" style={{
            background: 'var(--color-danger-bg)', color: 'var(--color-danger)',
            padding: '0.6rem 1rem', borderRadius: 'var(--radius-md)',
            fontSize: 'var(--font-sm)', marginBottom: 'var(--space-lg)',
            border: '1px solid rgba(239,68,68,0.2)',
          }}>
            {error}
          </div>
        )}

        {success && (
          <div role="status" style={{
            background: 'var(--color-success-bg)', color: 'var(--color-success)',
            padding: '0.6rem 1rem', borderRadius: 'var(--radius-md)',
            fontSize: 'var(--font-sm)', marginBottom: 'var(--space-lg)',
            border: '1px solid rgba(16,185,129,0.2)',
          }}>
            {success}
          </div>
        )}

        {/* Step 1: Enter email */}
        {step === 1 && (
          <form className="auth-form" onSubmit={handleSendOtp} noValidate>
            <div className="form-group">
              <label htmlFor="reset-email" className="form-label">Email Address</label>
              <input id="reset-email" type="email" className="form-input"
                placeholder="Enter your registered email" value={email}
                onChange={e => setEmail(e.target.value)} autoFocus aria-required="true" />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
              Send OTP
            </button>
          </form>
        )}

        {/* Step 2: Enter OTP */}
        {step === 2 && (
          <form className="auth-form" onSubmit={handleVerifyOtp} noValidate>
            <div className="form-group">
              <label htmlFor="reset-otp" className="form-label">Enter OTP</label>
              <input id="reset-otp" type="text" className="form-input"
                placeholder="6-digit OTP" value={otp} maxLength={6}
                onChange={e => setOtp(e.target.value)} autoFocus aria-required="true"
                inputMode="numeric" pattern="[0-9]*" />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
              Verify OTP
            </button>
          </form>
        )}

        {/* Step 3: New password */}
        {step === 3 && (
          <form className="auth-form" onSubmit={handleResetPassword} noValidate>
            <div className="form-group">
              <label htmlFor="new-pass" className="form-label">New Password</label>
              <input id="new-pass" type="password" className="form-input"
                placeholder="Enter new password" value={newPassword}
                onChange={e => setNewPassword(e.target.value)} autoFocus aria-required="true" />
            </div>
            <div className="form-group">
              <label htmlFor="confirm-new-pass" className="form-label">Confirm Password</label>
              <input id="confirm-new-pass" type="password" className="form-input"
                placeholder="Re-enter new password" value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)} aria-required="true" />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
              Reset Password
            </button>
          </form>
        )}

        <div className="auth-links" style={{ marginTop: 'var(--space-xl)' }}>
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <FiArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
