import { Link } from 'react-router-dom';

export default function About() {
  return (
    <main className="container" style={{ padding: '56px 24px', maxWidth: '760px' }}>
      <p className="hero-eyebrow">About Bookiss</p>
      <h1 style={{ fontSize: '2.4rem', marginBottom: '20px', lineHeight: 1.2 }}>
        Keeping books circulating inside local neighborhoods.
      </h1>
      <p style={{ marginBottom: '18px', fontSize: '1.05rem' }}>
        Bookiss is a hyperlocal book marketplace built for readers, students, and independent bookstores. Instead of shipping used paperbacks across the country or posting your phone number on public boards, Bookiss helps you buy and sell within your own city and PIN code.
      </p>
      <p className="muted" style={{ marginBottom: '32px' }}>
        Whether you are clearing out semester textbooks or looking for new titles stocked by a nearby bookstore, every listing is organized by location and backed by a clear separation between personal and storefront accounts.
      </p>

      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '12px' }}>How Bookiss Works</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
          <p><strong>1. Readers & Students:</strong> List second-hand books in your city. Incoming buyers send a private buy inquiry—your phone number is shared only if you accept.</p>
          <p><strong>2. Local Bookstores:</strong> Register a storefront account to publish new inventory with direct Call and WhatsApp contact details.</p>
          <p><strong>3. Simple Hand-offs:</strong> Because searches are filtered by city and PIN code, buyers and sellers can coordinate quick local pickups.</p>
        </div>
      </div>

      <div className="row">
        <Link to="/" className="btn">Browse Books</Link>
        <Link to="/contact" className="btn-outline">Get in Touch</Link>
      </div>
    </main>
  );
}