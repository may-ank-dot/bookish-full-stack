import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [roleType, setRoleType] = useState('Client'); // 'Client' | 'Company'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, registerClient, registerCompany } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    brandName: '',
    address: '',
    email: '',
    password: '',
    phone: '',
    locality: '',
    city: '',
    state: '',
    country: 'India',
    zip: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else if (roleType === 'Client') {
        await registerClient({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
          phone: form.phone,
          locality: form.locality,
          city: form.city,
          state: form.state,
          country: form.country,
          zip: form.zip,
        });
      } else {
        await registerCompany({
          brandName: form.brandName,
          address: form.address,
          email: form.email,
          password: form.password,
          phone: form.phone,
          locality: form.locality,
          city: form.city,
          state: form.state,
          country: form.country,
          zip: form.zip,
        });
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <main className="container" style={{ padding: '48px 24px', maxWidth: '540px' }}>
      <div className="card">
        <div
          className="row"
          style={{ marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}
        >
          <button
            type="button"
            className={mode === 'login' ? 'btn' : 'btn-outline'}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'btn' : 'btn-outline'}
            onClick={() => setMode('register')}
          >
            Register
          </button>
        </div>

        <h1 style={{ fontSize: '1.8rem', marginBottom: '16px' }}>
          {mode === 'login' ? 'Sign in to Bookiss' : 'Create an account'}
        </h1>

        {mode === 'register' && (
          <div className="row" style={{ marginBottom: '20px' }}>
            <button
              type="button"
              className={roleType === 'Client' ? 'btn' : 'btn-outline'}
              onClick={() => setRoleType('Client')}
            >
              Reader / Student
            </button>
            <button
              type="button"
              className={roleType === 'Company' ? 'btn' : 'btn-outline'}
              onClick={() => setRoleType('Company')}
            >
              Local Bookstore
            </button>
          </div>
        )}

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {mode === 'register' && roleType === 'Client' && (
            <div className="grid-2" style={{ gap: '12px' }}>
              <div>
                <label className="label">First Name</label>
                <input className="input" required value={form.firstName} onChange={setField('firstName')} />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input className="input" required value={form.lastName} onChange={setField('lastName')} />
              </div>
            </div>
          )}

          {mode === 'register' && roleType === 'Company' && (
            <>
              <div>
                <label className="label">Bookstore / Brand Name</label>
                <input className="input" required value={form.brandName} onChange={setField('brandName')} />
              </div>
              <div>
                <label className="label">Street Address</label>
                <input className="input" required value={form.address} onChange={setField('address')} />
              </div>
            </>
          )}

          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={form.email} onChange={setField('email')} />
          </div>

          <div>
            <label className="label">Password</label>
            <input className="input" type="password" required value={form.password} onChange={setField('password')} />
          </div>

          {mode === 'login' && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-6px' }}>
              <Link to="/forgot-password" className="muted" style={{ fontSize: '0.85rem' }}>
                Forgot password?
              </Link>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <label className="label">Phone</label>
                <input className="input" required value={form.phone} onChange={setField('phone')} />
              </div>
              <div className="grid-2" style={{ gap: '12px' }}>
                <div>
                  <label className="label">Locality / Neighborhood</label>
                  <input
                    className="input"
                    placeholder="e.g. Indirapuram"
                    required
                    value={form.locality}
                    onChange={setField('locality')}
                  />
                </div>
                <div>
                  <label className="label">City</label>
                  <input className="input" required value={form.city} onChange={setField('city')} />
                </div>
                <div>
                  <label className="label">PIN / Zip</label>
                  <input className="input" required value={form.zip} onChange={setField('zip')} />
                </div>
                <div>
                  <label className="label">State</label>
                  <input className="input" required value={form.state} onChange={setField('state')} />
                </div>
                <div>
                  <label className="label">Country</label>
                  <input className="input" required value={form.country} onChange={setField('country')} />
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn" disabled={loading} style={{ justifyContent: 'center', marginTop: '8px' }}>
            {loading ? 'Submitting...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </main>
  );
}