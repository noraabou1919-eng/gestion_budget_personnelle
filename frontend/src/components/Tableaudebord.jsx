import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import api from '../api';
import { useAuth } from '../AuthContext';
import Icon from './Icon';
import './Statistiques.css';

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const COLORS = ['#1b5e3b', '#4C956C', '#8fbf6a', '#f5c542', '#2E7D5B', '#A8D5BA', '#e0766b'];
const now = new Date();

const fmt = n => Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = d => {
  const [y, m, j] = String(d).slice(0, 10).split('-');
  return `${j}/${m}/${y}`;
};
const tooltipStyle = { borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(15,61,46,.15)', padding: '10px 14px' };

function CategoryBars({ rows, empty, colorOffset = 0 }) {
  if (!rows.length) return <p className="muted">{empty}</p>;
  return (
    <ul className="cat-list">
      {rows.map((c, i) => (
        <li key={c.name} className="cat-row">
          <div className="cat-head">
            <span className="dot" style={{ background: COLORS[(i + colorOffset) % COLORS.length] }} />
            <span className="cat-name">{c.name}</span>
            <span className="cat-amount">{fmt(c.total)} DH</span>
          </div>
          <div className="cat-track">
            <div className="cat-fill" style={{ width: `${c.percent}%`, background: COLORS[(i + colorOffset) % COLORS.length] }} />
          </div>
          <small className="muted">{c.percent}% · {c.count} opération{c.count > 1 ? 's' : ''}</small>
        </li>
      ))}
    </ul>
  );
}

function CoinsIllustration() {
  return (
    <svg className="notif-illu" viewBox="0 0 200 130" aria-hidden="true">
      <path d="M120 120c-6-34 8-62 40-80 4 30-6 60-40 80z" fill="#4C956C" />
      <path d="M150 124c4-26 18-44 44-52-2 24-14 42-44 52z" fill="#2E7D5B" />
      <path d="M96 124c-14-22-12-48 6-70 12 22 12 48-6 70z" fill="#8fbf6a" />
      <ellipse cx="62" cy="116" rx="36" ry="10" fill="#d9a441" />
      <rect x="26" y="96" width="72" height="20" fill="#f5c542" />
      <ellipse cx="62" cy="96" rx="36" ry="10" fill="#f9d97a" />
      <ellipse cx="62" cy="76" rx="30" ry="9" fill="#d9a441" />
      <rect x="32" y="62" width="60" height="14" fill="#f5c542" />
      <ellipse cx="62" cy="62" rx="30" ry="9" fill="#f9d97a" />
    </svg>
  );
}

export default function Tableaudebord() {
  const { user } = useAuth();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [tx, setTx] = useState([]);
  const [error, setError] = useState('');
  const [view, setView] = useState('jour');

  // Statistiques du mois choisi + dernières transactions de ce mois
 useEffect(() => {
     api.get('/statistics', { params: { month, year } })
       .then(res => {
         const d = res.data;
         setData(d);
         setError('');
 
         if (d.recent_transactions) {
           setTx(d.recent_transactions);
         } else {
           const mm = String(month).padStart(2, '0');
           const last = String(new Date(year, month, 0).getDate()).padStart(2, '0');
           api.get('/transactions', { params: { date_from: `${year}-${mm}-01`, date_to: `${year}-${mm}-${last}` } })
             .then(r => setTx(r.data.data.slice(0, 5)))
             .catch(() => setTx([]));
         }
 
         if (d.alerts) setAlerts(d.alerts);
         else api.get('/notifications').then(r => setAlerts(r.data)).catch(() => {});
       })
       .catch(() => setError('Impossible de charger le tableau de bord.'));
   }, [month, year]);
  // Alertes (budgets du mois en cours)
  useEffect(() => {
    api.get('/notifications').then(res => setAlerts(res.data)).catch(() => {});
  }, []);

  const exportPdf = async () => {
    try {
      const res = await api.get('/export/pdf', { params: { month, year }, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `rapport-${year}-${String(month).padStart(2, '0')}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Erreur lors de l'export PDF.");
    }
  };

  const years = [];
  for (let y = now.getFullYear() - 3; y <= now.getFullYear() + 1; y++) years.push(y);

  const firstName = (user?.name || '').split(' ')[0];
  const expenses = data?.expenses_by_category || [];
  const incomes = data?.income_by_category || [];
  const prev = data?.depenses_prev || 0;
  const variation = data && prev > 0 ? Math.round(((data.total_depenses - prev) / prev) * 100) : null;
  const revenus = data?.total_revenus || 0;
  const taux = revenus > 0 ? Math.round((data.solde / revenus) * 100) : 0;

  // Regroupement par semaine pour le graphique
  const daysInMonth = new Date(year, month, 0).getDate();
  const weeks = [[1, 7], [8, 14], [15, 21], [22, 31]].map(([a, b]) => {
    const end = Math.min(b, daysInMonth);
    const rows = (data?.daily || []).filter(d => d.day >= a && d.day <= end);
    return {
      label: `${a}-${end} ${MOIS[month - 1].slice(0, 3)}`,
      revenus: rows.reduce((s, d) => s + d.revenus, 0),
      depenses: rows.reduce((s, d) => s + d.depenses, 0),
    };
  });

  // Données du graphique : par jour (défaut) ou par semaine
  const days = (data?.daily || []).map(d => ({ label: String(d.day), revenus: d.revenus, depenses: d.depenses }));
  const chartData = view === 'jour' ? days : weeks;

  return (
    <div>
      {/* ----- Barre du haut ----- */}
      <div className="topbar">
        <div className="topbar-user">
          <span className="avatar avatar-lg">{(user?.name || '?').charAt(0).toUpperCase()}</span>
          <div>
            <h1>Bonjour, {firstName} 👋</h1>
            <p>Voici un résumé de vos finances ce mois-ci.</p>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="select-pill">
            <Icon name="calendar" size={18} />
            <select value={month} onChange={e => setMonth(Number(e.target.value))}>
              {MOIS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
            <select value={year} onChange={e => setYear(Number(e.target.value))}>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <button className="btn btn-dark" onClick={exportPdf}><Icon name="file" size={18} /> Exporter en PDF</button>
        </div>
      </div>

      <h2 className="dash-title"><Icon name="chart" size={26} /> Tableau de bord</h2>

      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted">Chargement...</p>}

      {data && (
        <>
          {/* ----- 4 cartes ----- */}
          <div className="stats">
            <div className="card stat stat-revenus">
              <div className="stat-icon i-green"><Icon name="wallet" size={22} /></div>
              <div className="stat-body">
                <span className="stat-label">Revenus</span>
                <strong className="stat-value">{fmt(data.total_revenus)} DH</strong>
                <small className="stat-note">Entrées de {MOIS[month - 1].toLowerCase()}</small>
              </div>
            </div>
            <div className="card stat stat-depenses">
              <div className="stat-icon i-red"><Icon name="card" size={22} /></div>
              <div className="stat-body">
                <span className="stat-label">Dépenses</span>
                <strong className="stat-value">{fmt(data.total_depenses)} DH</strong>
                {variation !== null ? (
                  <small className={variation > 0 ? 'stat-note trend-up' : 'stat-note trend-down'}>
                    {variation > 0 ? '↑' : '↓'} {Math.abs(variation)}% vs mois précédent
                  </small>
                ) : <small className="stat-note">Sorties du mois</small>}
              </div>
            </div>
            <div className="card stat stat-solde">
              <div className="stat-icon i-dark"><Icon name="target" size={22} /></div>
              <div className="stat-body">
                <span className="stat-label">Solde</span>
                <strong className="stat-value">{fmt(data.solde)} DH</strong>
                <small className="stat-note">Revenus − Dépenses</small>
              </div>
            </div>
            <div className="card stat stat-taux">
              <div className="stat-icon i-leaf"><Icon name="leaf" size={22} /></div>
              <div className="stat-body">
                <span className="stat-label">Taux d'épargne</span>
                <strong className="stat-value">{taux} %</strong>
                <div className="mini-progress"><div style={{ width: `${Math.max(0, Math.min(100, taux))}%` }} /></div>
              </div>
            </div>
          </div>

         {/* ----- Graphique + Notifications (bien visibles) ----- */}
                   <div className="charts">
                     <div className="card chart-card">
                       <div className="row-between chart-head">
                         <h3><Icon name="chart" size={20} /> Revenus et dépenses du mois</h3>
                         <div className="chart-legend">
                           <span><i className="dot dot-revenu" /> Revenus</span>
                           <span><i className="dot dot-depense" /> Dépenses</span>
                           <button type="button" className={view === 'jour' ? 'btn btn-small' : 'btn btn-small btn-secondary'} onClick={() => setView('jour')}>Par jour</button>
                           <button type="button" className={view === 'semaine' ? 'btn btn-small' : 'btn btn-small btn-secondary'} onClick={() => setView('semaine')}>Par semaine</button>
                         </div>
                       </div>
                       {data.count === 0 ? (
                         <p className="muted">Aucune transaction en {MOIS[month - 1]} {year}.</p>
                       ) : (
                         <ResponsiveContainer width="100%" height={270}>
                           <BarChart data={chartData} barGap={view === 'jour' ? 2 : 8}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6F2EA" />
                             <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b8279', fontSize: 12 }} />
                             <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b8279', fontSize: 12 }} />
                             <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F9FCF8' }}
                               labelFormatter={l => (view === 'jour' ? `${l} ${MOIS[month - 1]}` : l)}
                               formatter={v => `${fmt(v)} DH`} />
                             <Bar dataKey="revenus" name="Revenus" fill="#1b5e3b" radius={[6, 6, 0, 0]} maxBarSize={view === 'jour' ? 14 : 36} />
                             <Bar dataKey="depenses" name="Dépenses" fill="#f0907a" radius={[6, 6, 0, 0]} maxBarSize={view === 'jour' ? 14 : 36} />
                           </BarChart>
                         </ResponsiveContainer>
                       )}
                     </div>
         
                     <div className="card chart-card notif-card" style={alerts.length > 0 ? { border: '1.5px solid #f3c9c4', background: 'linear-gradient(160deg, #fff7f6, #fde9e6)' } : undefined}>
                       <h3><Icon name="bell" size={20} /> Notifications</h3>
                       {alerts.length === 0 ? (
                         <p className="notif-ok"><Icon name="check" size={18} /> Tout va bien : aucun budget dépassé.</p>
                       ) : (
                         <ul className="notif-list">
                           {alerts.map(a => (
                             <li key={a.message} className={`notif-item notif-item-${a.level}`}>
                               <Icon name="alert" size={20} />
                               <span>{a.message}</span>
                             </li>
                           ))}
                         </ul>
                       )}
                       {alerts.length > 0 && <Link className="pill-link" to="/budgets">Voir les budgets <Icon name="arrow" size={14} /></Link>}
                       <CoinsIllustration />
                     </div>
                   </div>
         
                   {/* ----- Transactions + Dépenses par catégorie ----- */}
                   <div className="charts">
                     <div className="card chart-card">
                       <div className="row-between chart-head">
                         <h3><Icon name="repeat" size={20} /> Détails des transactions</h3>
                         <Link className="pill-link" to="/transactions">Voir toutes <Icon name="arrow" size={14} /></Link>
                       </div>
                       {tx.length === 0 ? (
                         <p className="muted">Aucune transaction en {MOIS[month - 1]} {year}.</p>
                       ) : (
                         <div className="table-wrap">
                           <table>
                             <thead>
                               <tr><th>Date</th><th>Description</th><th>Catégorie</th><th>Type</th><th className="num">Montant</th></tr>
                             </thead>
                             <tbody>
                               {tx.map(t => (
                                 <tr key={t.id}>
                                   <td>{fmtDate(t.date)}</td>
                                   <td>{t.description || '—'}</td>
                                   <td><span className="chip">{t.category?.name}</span></td>
                                   <td><span className={`badge badge-${t.type}`}>{t.type === 'revenu' ? 'Revenu' : 'Dépense'}</span></td>
                                   <td className={`num ${t.type}`}>{t.type === 'revenu' ? '+' : '−'}{fmt(t.amount)} DH</td>
                                 </tr>
                               ))}
                             </tbody>
                           </table>
                         </div>
                       )}
                     </div>
         
                     <div className="card chart-card">
                       <h3><Icon name="pie" size={20} /> Dépenses par catégorie</h3>
                       {expenses.length === 0 ? (
                         <p className="muted">Aucune dépense ce mois-ci.</p>
                       ) : (
                         <div className="donut-row">
                           <div className="donut-wrap">
                             <ResponsiveContainer width="100%" height={210}>
                               <PieChart>
                                 <Pie data={expenses} dataKey="total" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2} stroke="none">
                                   {expenses.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                 </Pie>
                                 <Tooltip contentStyle={tooltipStyle} formatter={v => `${fmt(v)} DH`} />
                               </PieChart>
                             </ResponsiveContainer>
                             <div className="donut-center">
                               <small>Total</small>
                               <strong>{fmt(data.total_depenses)}</strong>
                               <small>DH</small>
                             </div>
                           </div>
                           <ul className="legend-list">
                             {expenses.map((c, i) => (
                               <li key={c.name}>
                                 <i className="dot" style={{ background: COLORS[i % COLORS.length] }} />
                                 <span className="legend-name">{c.name}</span>
                                 <span className="legend-amount">{fmt(c.total)} DH</span>
                                 <span className="legend-pct">{c.percent}%</span>
                               </li>
                             ))}
                           </ul>
                         </div>
                       )}
                     </div>
                   </div>

          {/* ----- Détails du mois ----- */}
          <div className="charts charts-even">
            <div className="card chart-card">
              <h3><Icon name="wallet" size={20} /> Revenus par catégorie</h3>
              <CategoryBars rows={incomes} empty="Aucun revenu ce mois-ci." colorOffset={1} />
            </div>
            <div className="card chart-card">
              <h3><Icon name="target" size={20} /> Budgets de {MOIS[month - 1]}</h3>
              {data.budgets.length === 0 ? <p className="muted">Aucun budget pour ce mois.</p> : data.budgets.map(b => (
                <div key={b.id} className="budget-item">
                  <div className="row-between">
                    <strong>{b.category}</strong>
                    <span>{fmt(b.spent)} / {fmt(b.limit)} DH ({b.percent}%)</span>
                  </div>
                  <div className="progress">
                    <div className={b.spent > b.limit ? 'bar over' : 'bar'} style={{ width: `${Math.min(100, b.percent)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
