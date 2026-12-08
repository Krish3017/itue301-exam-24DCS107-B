import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-dot" />
          SwiftParcel
        </Link>

        {token && (
          <nav className="nav-links">
            {role === 'customer' && (
              <>
                <Link
                  to="/book"
                  className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
                >
                  Book Parcel
                </Link>
                <Link
                  to="/my-parcels"
                  className={`nav-link ${location.pathname === '/my-parcels' ? 'active' : ''}`}
                >
                  My Parcels
                </Link>
              </>
            )}

            {role === 'agent' && (
              <Link
                to="/agent"
                className={`nav-link ${location.pathname === '/agent' ? 'active' : ''}`}
              >
                Agent Panel
              </Link>
            )}
          </nav>
        )}

        {token ? (
          <div className="nav-user">
            <span className="nav-user-meta">
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <Link to="/" className="nav-link">
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}

export default NavBar;
