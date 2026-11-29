import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import './NotificationBanner.css';

export default function NotificationBanner() {
  const { user } = useAuth();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [closed, setClosed] = useState([]);

  // Recharge les alertes à chaque changement de page
  useEffect(() => {
    if (!user) return;
    api.get('/notifications')
      .then(res => setItems(res.data))
      .catch(() => {});
  }, [user, location.pathname]);

  if (!user) return null;
  const visible = items.filter(i => !closed.includes(i.message));
  if (visible.length === 0) return null;

  return (
    <div className="notif-stack" role="alert">
      {visible.map(n => (
        <div key={n.message} className={`notif notif-${n.level}`}>
          <span className="notif-icon">{n.level === 'danger' ? '⛔' : '⚠️'}</span>
          <span className="notif-text">{n.message}</span>
          <button className="notif-close" aria-label="Fermer"
            onClick={() => setClosed([...closed, n.message])}>×</button>
        </div>
      ))}
    </div>
  );
}
