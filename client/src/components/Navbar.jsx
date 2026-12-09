import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const onLogout = async () => { await logout(); navigate('/'); };

  return (
    <header className="nav">
      <Link className="logo" to="/">🐾 PawHome</Link>
      <nav>
        <Link to="/">Browse Pets</Link>
        {!user ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        ) : (
          <>
            <Link to={user.role === 'admin' ? '/admin' : '/user'}>
              {user.role === 'admin' ? 'Admin Panel' : 'My Dashboard'}
            </Link>
            <span>Hi, {user.name}</span>
            <button onClick={onLogout}>Logout</button>
          </>
        )}
      </nav>
    </header>
  );
}
