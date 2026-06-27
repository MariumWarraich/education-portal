import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar__brand">
        <span className="navbar__mark">P</span>
        Pathway
      </Link>
      <nav className="navbar__links">
        <Link to="/resources">Resources</Link>
        <Link to="/quizzes">Quizzes</Link>
        {user && <Link to="/dashboard">Dashboard</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
      </nav>
      <div className="navbar__auth">
        {user ? (
          <>
            <span className="navbar__user">Hi, {user.name.split(' ')[0]}</span>
            <button className="btn btn--ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn--ghost">Log in</Link>
            <Link to="/register" className="btn btn--primary">Get started</Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
