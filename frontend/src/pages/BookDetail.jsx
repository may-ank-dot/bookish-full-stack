import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { inquiriesApi } from '../api/bookissApi';
import { useAuth } from '../context/AuthContext';

export default function BookDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isClient } = useAuth();

  const [book, setBook] = useState(state?.book || null);
  const [loadingBook, setLoadingBook] = useState(!state?.book);
  const [activeIndex, setActiveIndex] = useState(0);

  const [message, setMessage] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setActiveIndex(0);
    if (state?.book) {
      setBook(state.book);
      setLoadingBook(false);
      return;
    }

    let active = true;
    setLoadingBook(true);
    // Uses GET /api/books/{id} if implemented on your Spring Boot controller.
    api
      .get(`/books/${id}`)
      .then((res) => {
        if (active) setBook(res.data);
      })
      .catch(() => {
        if (active) setBook(null);
      })
      .finally(() => {
        if (active) setLoadingBook(false);
      });

    return () => {
      active = false;
    };
  }, [id, state?.book]);

  const images = useMemo(() => {
    if (!book) return [];
    if (Array.isArray(book.imageUrls) && book.imageUrls.length > 0) {
      return book.imageUrls.slice(0, 5);
    }
    return book.imageUrl ? [book.imageUrl] : [];
  }, [book]);

  const sendInquiry = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await inquiriesApi.send(id, message);
      setStatusMsg('Buy inquiry sent. The seller will review it without seeing your phone number.');
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send inquiry.');
    }
  };

  if (loadingBook) {
    return (
      <main className="container" style={{ padding: '40px 24px', maxWidth: '880px' }}>
        <p className="muted">Loading book details...</p>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="container" style={{ padding: '40px 24px', maxWidth: '880px' }}>
        <p className="muted">Book details are not available for direct reload yet.</p>
        <button className="btn-outline" style={{ marginTop: '16px' }} onClick={() => navigate('/')}>
          Back to Browse
        </button>
      </main>
    );
  }

  return (
    <main className="container" style={{ padding: '40px 24px', maxWidth: '880px' }}>
      <button onClick={() => navigate(-1)} className="btn-outline" style={{ marginBottom: '24px' }}>
        ← Back
      </button>

      <div className="card grid-2">
        <div>
          {images.length > 0 ? (
            <>
              <img
                src={images[activeIndex] || images[0]}
                alt={`${book.title} photo ${activeIndex + 1}`}
                style={{
                  width: '100%',
                  maxHeight: '360px',
                  objectFit: 'cover',
                  border: '1px solid var(--border)',
                }}
              />
              {images.length > 1 && (
                <div className="row" style={{ marginTop: '10px', gap: '8px' }}>
                  {images.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className="btn-outline"
                      style={{
                        padding: '2px',
                        borderColor: idx === activeIndex ? 'var(--accent)' : 'var(--border)',
                      }}
                    >
                      <img
                        src={url}
                        alt={`Thumbnail ${idx + 1}`}
                        style={{ width: '64px', height: '64px', objectFit: 'cover', display: 'block' }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="book-cover-placeholder" style={{ maxHeight: '360px' }}>
              No cover image
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <span className="badge badge-accent" style={{ width: 'fit-content' }}>
            {book.bookCondition === 'NEW' ? 'New Inventory' : 'Second-Hand'}
          </span>
          <h1 style={{ fontSize: '2rem' }}>{book.title}</h1>
          <p className="muted">by {book.author}</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 500 }}>₹{book.price}</p>
          <p>{book.description}</p>
          <p className="muted" style={{ fontSize: '0.9rem' }}>
            Category: {book.category} · Stock: {book.stock} · {book.city} ({book.zip})
          </p>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />

          {book.sellerPhone ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p className="muted" style={{ fontSize: '0.85rem' }}>Verified Local Bookstore</p>
              <div className="row">
                <a href={`tel:${book.sellerPhone}`} className="btn">Call Store</a>
                <a
                  href={`https://wa.me/${book.sellerPhone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <div>
              <p className="muted" style={{ fontSize: '0.85rem', marginBottom: '10px' }}>
                Privacy-First Listing: Contact details stay hidden until the seller accepts your request.
              </p>
              {isAuthenticated && isClient ? (
                <form onSubmit={sendInquiry} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <textarea
                    className="textarea"
                    rows={3}
                    maxLength={500}
                    required
                    placeholder="Write a message to the seller..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  {error && <div className="error-box">{error}</div>}
                  {statusMsg && <p style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>{statusMsg}</p>}
                  <button type="submit" className="btn" style={{ width: 'fit-content' }}>
                    Send Buy Request
                  </button>
                </form>
              ) : (
                <p className="muted">Sign in with a Reader (Client) account to send a buy request.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}