import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="serif" style={{ fontSize: '1.5rem' }}>Bookish</Link>
            <p className="muted" style={{ maxWidth: '340px', marginTop: '10px', fontSize: '0.9rem' }}>
              A hyperlocal marketplace connecting readers, students, and independent bookstores within the same city.
            </p>
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/">Browse Books</Link>
            <Link to="/stores">Local Bookstores</Link>
            <Link to="/sell">List a Book</Link>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
          </div>
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', fontSize: '0.82rem' }} className="muted">
          © {new Date().getFullYear()} Bookiss. All rights reserved.
        </div>
      </div>
    </footer>
  );
}