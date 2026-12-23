import { useEffect, useState } from 'react';
import { booksApi, inquiriesApi } from '../api/bookissApi';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { isClient } = useAuth();
  const [tab, setTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);

  const loadAll = async () => {
    const lRes = await booksApi.getMyListings();
    setListings(lRes.data || []);
    if (isClient) {
      const [rRes, sRes] = await Promise.all([
        inquiriesApi.getReceived(),
        inquiriesApi.getSent(),
      ]);
      setReceived(rRes.data || []);
      setSent(sRes.data || []);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const markSold = async (id) => {
    await booksApi.markSold(id);
    loadAll();
  };

  const deleteBook = async (id) => {
    await booksApi.remove(id);
    loadAll();
  };

  const respondInquiry = async (id, status) => {
    await inquiriesApi.updateStatus(id, status);
    loadAll();
  };

  return (
    <main className="container" style={{ padding: '40px 24px' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>Dashboard</h1>
      <div className="row" style={{ marginBottom: '24px' }}>
        <button className={tab === 'listings' ? 'btn' : 'btn-outline'} onClick={() => setTab('listings')}>My Listings ({listings.length})</button>
        {isClient && (
          <>
            <button className={tab === 'received' ? 'btn' : 'btn-outline'} onClick={() => setTab('received')}>Received Requests ({received.length})</button>
            <button className={tab === 'sent' ? 'btn' : 'btn-outline'} onClick={() => setTab('sent')}>Sent Requests ({sent.length})</button>
          </>
        )}
      </div>

      {tab === 'listings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {listings.map((b) => (
            <div key={b.id} className="card row" style={{ justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>{b.title}</h3>
                <p className="muted">₹{b.price} · Stock: {b.stock === 0 ? 'Sold' : b.stock}</p>
              </div>
              <div className="row">
                {b.stock > 0 && <button className="btn-outline" onClick={() => markSold(b.id)}>Mark Sold</button>}
                <button className="btn-danger" onClick={() => deleteBook(b.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'received' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {received.map((inq) => (
            <div key={inq.id} className="card row" style={{ justifyContent: 'space-between' }}>
              <div>
                <span className="badge">{inq.status}</span>
                <p style={{ marginTop: '6px' }}>{inq.message}</p>
              </div>
              {inq.status === 'PENDING' && (
                <div className="row">
                  <button className="btn" onClick={() => respondInquiry(inq.id, 'ACCEPTED')}>Accept</button>
                  <button className="btn-danger" onClick={() => respondInquiry(inq.id, 'REJECTED')}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'sent' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sent.map((inq) => (
            <div key={inq.id} className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="badge badge-accent">{inq.status}</span>
                {inq.sellerPhone && <strong>Seller Phone: {inq.sellerPhone}</strong>}
              </div>
              <p style={{ marginTop: '8px' }}>{inq.message}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}