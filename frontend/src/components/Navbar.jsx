import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import CapitalisLogo from './CapitalisLogo';
import Icon from './Icon';

function Piggy() {
  return (
    <svg viewBox="0 0 140 100" width="120" aria-hidden="true">
      <circle cx="96" cy="14" r="11" fill="#f5c542" /><text x="96" y="19" textAnchor="middle" fontSize="13" fontWeight="800" fill="#8a5a00">$</text>
      <ellipse cx="68" cy="64" rx="42" ry="30" fill="#f7b9a6" />
      <ellipse cx="38" cy="38" rx="9" ry="12" fill="#f19b86" transform="rotate(-25 38 38)" />
      <ellipse cx="108" cy="66" rx="10" ry="12" fill="#f4a48f" />
      <rect x="40" y="84" width="11" height="14" rx="4" fill="#f19b86" />
      <rect x="82" y="84" width="11" height="14" rx="4" fill="#f19b86" />
      <rect x="58" y="40" width="22" height="5" rx="2.5" fill="#c4705c" />
      <circle cx="46" cy="58" r="3.4" fill="#17302a" />
      <path d="M12 96c6-16 14-24 28-26-4 12-12 20-28 26z" fill="#4C956C" opacity=".9" />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
       <CapitalisLogo layout="stacked" onDark markSize={96} wordSize="1.9rem" tagline />
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" end><Icon name="home" size={20} /><span>Tableau de bord</span></NavLink>
        <NavLink to="/transactions"><Icon name="repeat" size={20} /><span>Transactions</span></NavLink>
        <NavLink to="/categories"><Icon name="grid" size={20} /><span>Catégories</span></NavLink>
        <NavLink to="/budgets"><Icon name="target" size={20} /><span>Budgets</span></NavLink>
        <button type="button" onClick={handleLogout}><Icon name="logout" size={20} /><span>Déconnexion</span></button>
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-promo">
        <Piggy />
        <p>Gérez mieux,<br />Vivez mieux !</p>
      </div>
    </aside>
  );
}
