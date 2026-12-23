// src/pages/Stores.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { companyApi } from '../api/bookissApi';

export default function Stores() {
  const [city, setCity] = useState('');
  const [stores, setStores] = useState([]);
  const [error, setError] = useState('');

  const searchStores = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await companyApi.listByCity(city);
      setStores(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load bookstores.');
    }
  };

  return (
    <main className="container" style={{ padding: '40px 24px' }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: '12px' }}>Local Bookstores</h1>
      <form onSubmit={searchStores} className="row" style={{ marginBottom: '28px' }}>
        <input className="input" style={{ maxWidth: '320px' }} placeholder="Enter city name..." value={city} onChange={(e) => setCity(e.target.value)} required />
        <button type="submit" className="btn">Find Stores</button>
      </form>
      {error && <div className="error-box">{error}</div>}
      <div className="grid-3">
        {stores.map((s) => (
          <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.35rem' }}>{s.brandName}</h3>
            <p className="muted">{s.address}, {s.city} ({s.zip})</p>
            <p style={{ fontSize: '0.9rem' }}>Phone: {s.phone}</p>
            <Link to={`/stores/${s.id}`} className="btn-outline" style={{ width: 'fit-content', marginTop: '8px' }}>View Catalog</Link>
          </div>
        ))}
      </div>
    </main>
  );
}