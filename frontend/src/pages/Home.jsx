import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, SlidersHorizontal, ShieldCheck, Store } from 'lucide-react';
import { booksApi } from '../api/bookissApi';

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    title: '',
    city: '',
    locality: '',
    zip: '',
    category: '',
    condition: '',
    sortBy: 'newest',
    page: 0,
    size: 12,
  });
  const [pageMeta, setPageMeta] = useState({number: 0, totalPages: 1, totalElements: 0 });

  const fetchBooks = async (overrideFilters) => {
    const active = overrideFilters || filters;
    setLoading(true);
    setError('');
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(active).filter(([, v]) => String(v).trim() !== '')
      );
      const res = await booksApi.search(cleanParams);
      const isPage = res.data && !Array.isArray(res.data) && Array.isArray(res.data.content);
      setBooks(isPage ? res.data.content : Array.isArray(res.data) ? res.data : []);
      setPageMeta(
        isPage
          ? { number: res.data.number, totalPages: res.data.totalPages, totalElements: res.data.totalElements }
          : { number: 0, totalPages: 1, totalElements: Array.isArray(res.data) ? res.data.length : 0 }
);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Could not load listings from the server.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleConditionTab = (condition) => {
    const next = { ...filters, condition };
    setFilters(next);
    fetchBooks(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchBooks();
  };

  const clearAll = () => {
    const empty = { title: '', city: '', zip: '', category: '', condition: '' };
    setFilters(empty);
    fetchBooks(empty);
  };

  return (
    <main>
      {/* Hero + Unified Search Bar */}
      <section className="hero">
        <div className="container">
          <p className="hero-eyebrow">Hyperlocal Book Marketplace</p>
          <h1 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.1rem)', maxWidth: '720px', lineHeight: 1.15 }}>
            Buy and pass on books within your own city.
          </h1>
          <p className="muted" style={{ marginTop: '14px', maxWidth: '580px', fontSize: '1.02rem' }}>
            Second-hand listings from local readers with privacy-first inquiries, alongside new inventory from neighborhood bookstores.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="search-shell">
              <div className="search-field" style={{ flex: 1.4 }}>
                <Search size={17} className="muted" />
                <input
                  placeholder="Search by book title or keyword"
                  value={filters.title}
                  onChange={(e) => setFilters({ ...filters, title: e.target.value })}
                />
              </div>

              <div className="search-field" style={{ flex: 0.9 }}>
                <MapPin size={17} className="muted" />
                <input
                  placeholder="City"
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                />
              </div>

              <button type="submit" className="search-submit">
                Search Books
              </button>
            </div>

            {showFilters && (
              <div className="advanced-drawer">
                <div>
                  <label className="label">PIN / Zip Code</label>
                  <input
                    className="input"
                    placeholder="e.g. 848101"
                    value={filters.zip}
                    onChange={(e) => setFilters({ ...filters, zip: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Category</label>
                  <input
                    className="input"
                    placeholder="e.g. Fiction, Engineering"
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Locality / Neighborhood</label>
                  <input
                    className="input"
                    placeholder="e.g. Indirapuram, Sector 62"
                    value={filters.locality}
                    onChange={(e) => setFilters({ ...filters, locality: e.target.value, page: 0 })}
                  />
                </div>
                <div>
                  <label className="label">Sort By</label>
                  <select
                    className="select"
                    value={filters.sortBy}
                    onChange={(e) => {
                      const next = { ...filters, sortBy: e.target.value, page: 0 };
                      setFilters(next);
                      fetchBooks(next);
                    }}
                  >
                    <option value="newest">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                  <button type="submit" className="btn">Apply</button>
                  <button type="button" className="btn-outline" onClick={clearAll}>Reset</button>
                </div>
              </div>
            )}
          </form>

          <div className="condition-tabs" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ gap: '8px' }}>
              {[
                { label: 'All Books', value: '' },
                { label: 'Second-Hand', value: 'SECOND_HAND' },
                { label: 'New from Stores', value: 'NEW' },
              ].map((tab) => (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => handleConditionTab(tab.value)}
                  className={`tab-btn ${filters.condition === tab.value ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="btn-outline"
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            >
              <SlidersHorizontal size={14} />
              {showFilters ? 'Hide Filters' : 'More Filters'}
            </button>
          </div>
        </div>
      </section>

      {/* Listings Feed */}
      <section className="container">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.6rem' }}>Available Nearby</h2>
          <span className="muted" style={{ fontSize: '0.9rem' }}>
            {loading ? 'Updating...' : `${books.length} listing${books.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {error && <div className="error-box">{error}</div>}

        {loading ? (
          <p className="muted" style={{ padding: '32px 0' }}>Loading local listings...</p>
        ) : books.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <p className="serif" style={{ fontSize: '1.3rem', marginBottom: '8px' }}>No matching books right now</p>
            <p className="muted" style={{ marginBottom: '16px' }}>Try clearing your filters or searching a nearby city.</p>
            <button onClick={clearAll} className="btn-outline">Clear Filters</button>
          </div>
        ) : (
          <div className="grid-3">
            {pageMeta.totalPages > 1 && (
              <div className="row" style={{ justifyContent: 'center', marginTop: '32px', gap: '12px' }}>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={pageMeta.number <= 0 || loading}
                  onClick={() => {
                    const next = { ...filters, page: pageMeta.number - 1 };
                    setFilters(next);
                    fetchBooks(next);
                  }}
                >
                  ← Previous
                </button>
                <span className="muted" style={{ fontSize: '0.9rem' }}>
                  Page {pageMeta.number + 1} of {pageMeta.totalPages}
                </span>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={pageMeta.number + 1 >= pageMeta.totalPages || loading}
                  onClick={() => {
                    const next = { ...filters, page: pageMeta.number + 1 };
                    setFilters(next);
                    fetchBooks(next);
                  }}
                >
                  Next →
                </button>
              </div>
            )}
            {books.map((book) => {
              const coverUrl =
                Array.isArray(book.imageUrls) && book.imageUrls.length > 0
                  ? book.imageUrls[0]
                  : book.imageUrl;
              const photoCount = Array.isArray(book.imageUrls)
                ? book.imageUrls.length
                : book.imageUrl
                  ? 1
                  : 0;

              return (
                <article key={book.id} className="book-card">
                  <div style={{ position: 'relative' }}>
                    {coverUrl ? (
                      <img src={coverUrl} alt={book.title} className="book-cover" />
                    ) : (
                      <div className="book-cover-placeholder">No cover image</div>
                    )}
                    {photoCount > 1 && (
                      <span
                        className="badge"
                        style={{
                          position: 'absolute',
                          bottom: '10px',
                          right: '10px',
                          background: 'var(--bg)',
                        }}
                      >
                        {photoCount} photos
                      </span>
                    )}
                  </div>

                  <div className="book-body">
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                      <span className={`badge ${book.bookCondition === 'NEW' ? 'badge-accent' : ''}`}>
                        {book.bookCondition === 'NEW' ? 'New' : 'Second-Hand'}
                      </span>
                      <span className="muted" style={{ fontSize: '0.8rem' }}>
                        {[book.locality, book.city].filter(Boolean).join(', ')}
                        {book.zip ? ` (${book.zip})` : ''}
                      </span>
                    </div>

                    <div>
                      <h3 style={{ fontSize: '1.28rem', lineHeight: 1.25 }}>{book.title}</h3>
                      <p className="muted" style={{ fontSize: '0.88rem', marginTop: '2px' }}>{book.author}</p>
                    </div>

                    <div
                      className="row"
                      style={{
                        justifyContent: 'space-between',
                        marginTop: 'auto',
                        paddingTop: '12px',
                        borderTop: '1px solid var(--border)',
                      }}
                    >
                      <strong style={{ fontSize: '1.1rem' }}>₹{book.price}</strong>
                      <Link
                        to={`/books/${book.id}`}
                        state={{ book }}
                        className="btn-outline"
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quiet Editorial Value Strip */}
      <section className="container" style={{ marginTop: '64px' }}>
        <div className="grid-2">
          <div className="card">
            <ShieldCheck size={20} style={{ color: 'var(--accent)', marginBottom: '10px' }} />
            <h3 style={{ fontSize: '1.3rem', marginBottom: '6px' }}>Privacy-First for Readers</h3>
            <p className="muted" style={{ fontSize: '0.92rem' }}>
              Your phone number stays hidden on second-hand listings until you personally review and accept a buyer’s inquiry.
            </p>
          </div>
          <div className="card">
            <Store size={20} style={{ color: 'var(--accent)', marginBottom: '10px' }} />
            <h3 style={{ fontSize: '1.3rem', marginBottom: '6px' }}>Direct Contact for Bookstores</h3>
            <p className="muted" style={{ fontSize: '0.92rem' }}>
              Verified local bookstores can list new stock with public Call and WhatsApp options so readers can reach them directly.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}