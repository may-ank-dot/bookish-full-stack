import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { isAuthenticated, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;

    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  return (
    <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
      <div
        className="container"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '68px',
        }}
      >
        <Link to="/" className="serif" style={{ fontSize: '1.6rem', letterSpacing: '-0.02em' }}>
          Bookish
        </Link>

        <nav className="row" style={{ gap: '20px' }}>
          <Link to="/">Browse</Link>
          <Link to="/stores">Bookstores</Link>

          {isAuthenticated && <Link to="/sell">List a Book</Link>}
          {isAuthenticated && <Link to="/dashboard">Dashboard</Link>}
          {isAuthenticated && <Link to="/profile">Profile</Link>}

          <div className="nav-dropdown" ref={dropdownRef}>
            <button
              type="button"
              className="nav-dropdown-trigger"
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              onClick={() => setMoreOpen((prev) => !prev)}
            >
              More
              <ChevronDown
                size={15}
                style={{
                  transform: moreOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.15s ease',
                }}
              />
            </button>

            {moreOpen && (
              <div className="nav-dropdown-menu" role="menu">
                <Link to="/about" role="menuitem" className="nav-dropdown-item">
                  About Us
                </Link>
                <Link to="/contact" role="menuitem" className="nav-dropdown-item">
                  Contact Us
                </Link>
                <Link to="/privacy" role="menuitem" className="nav-dropdown-item">
                  Privacy Policy
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="btn-outline"
            aria-label="Toggle theme"
            style={{ padding: '7px 10px' }}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {isAuthenticated ? (
            <button type="button" onClick={handleLogout} className="btn-outline">
              Logout ({role})
            </button>
          ) : (
            <Link to="/auth" className="btn">Sign In</Link>
          )}
        </nav>
      </div>
    </header>
  );
}