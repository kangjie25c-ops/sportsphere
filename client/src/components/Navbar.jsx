import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        SportSphere
      </Link>
      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        {user && <NavLink to="/tournaments">Tournaments</NavLink>}
        {user && !isAdmin && <NavLink to="/propose">Propose</NavLink>}
        {user && <NavLink to="/my-activities">My activities</NavLink>}
        {user && <NavLink to="/my-registrations">My sign-ups</NavLink>}
        {user && <NavLink to="/profile">Profile</NavLink>}
        {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        {!user && <NavLink to="/login">Login</NavLink>}
        {!user && <NavLink to="/register">Register</NavLink>}
        {user && (
          <button type="button" className="btn-link" onClick={logout}>
            Logout ({user.name})
          </button>
        )}
      </nav>
    </header>
  );
}
