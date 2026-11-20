import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <strong>Gestion Budgétaire</strong>
      <div className="links">
        <NavLink to="/" end>Tableau de bord</NavLink>
        <NavLink to="/transactions">Transactions</NavLink>
        <NavLink to="/categories">Catégories</NavLink>
        <NavLink to="/budgets">Budgets</NavLink>
      </div>
      <div>
        <span>{user.name} </span>
        <button className="btn btn-small" onClick={handleLogout}>Déconnexion</button>
      </div>
    </nav>
  );
}
