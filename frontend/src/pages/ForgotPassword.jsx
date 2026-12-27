import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/bookissApi';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('request'); // 'request' | 'verify'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const requestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setMsg('A 6-digit OTP has been sent to your email address.');
      setStep('verify');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    if (otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP sent to your email.Also.');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ email, otp: otp.trim(), newPassword });
      setMsg('Password updated. Redirecting to sign in...');
      setTimeout(() => navigate('/auth'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ padding: '48px 24px', maxWidth: '480px' }}>
      <div className="card">
        <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Reset Password</h1>
        <p className="muted" style={{ fontSize: '0.92rem', marginBottom: '20px' }}>
          {step === 'request'
            ? 'Enter your account email to receive a 6-digit verification code.'
            : 'Enter the 6-digit OTP from your email, Check spam folder if not found in inbox, and choose a new password. '}
        </p>

        {error && <div className="error-box">{error}</div>}
        {msg && <p style={{ color: 'var(--danger)', fontSize: '0.9rem', marginBottom: '14px' }}>{msg}</p>}

        {step === 'request' ? (
          <form onSubmit={requestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="btn" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? 'Sending...' : 'Send 6-Digit OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitReset} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label className="label">6-Digit OTP</label>
              <input
                className="input"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            <div>
              <label className="label">New Password</label>
              <input
                className="input"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div style={{ marginTop: '16px', fontSize: '0.9rem' }}>
          <Link to="/auth" className="muted">← Back to Sign In</Link>
        </div>
      </div>
    </main>
  );
}