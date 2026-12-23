import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { booksApi, companyApi } from '../api/bookissApi';

export default function StoreCatalog() {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([companyApi.getById(id), booksApi.getByCompany(id)])
      .then(([storeRes, booksRes]) => {
        if (!active) return;
        setStore(storeRes.data);
        const list = Array.isArray(booksRes.data)
          ? booksRes.data
          : booksRes.data?.content ?? [];
        setBooks(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Could not load bookstore catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="container" style={{ padding: '40px 24px' }}>
      {store && (
        <div className="card" style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '2rem' }}>{store.brandName}</h1>
          <p className="muted">
            {store.address}, {store.city} ({store.zip}) · {store.phone}
          </p>
        </div>
      )}

      {error && <div className="error-box">{error}</div>}

      {loading ? (
        <p className="muted">Loading catalog...</p>
      ) : (
        <div className="grid-3">
          {books.map((book) => {
            const coverUrl =
              Array.isArray(book.imageUrls) && book.imageUrls.length > 0
                ? book.imageUrls[0]
                : book.imageUrl;

            return (
              <article key={book.id} className="book-card">
                {coverUrl ? (
                  <img src={coverUrl} alt={book.title} className="book-cover" />
                ) : (
                  <div className="book-cover-placeholder">No cover image</div>
                )}
                <div className="book-body">
                  <h3 style={{ fontSize: '1.25rem' }}>{book.title}</h3>
                  <p className="muted">{book.author}</p>
                  <div
                    className="row"
                    style={{
                      justifyContent: 'space-between',
                      marginTop: 'auto',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <strong>₹{book.price}</strong>
                    <Link to={`/books/${book.id}`} state={{ book }} className="btn-outline">
                      Details
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}