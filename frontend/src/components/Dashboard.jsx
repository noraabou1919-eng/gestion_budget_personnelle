import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import api from '../api';

const COLORS = ['#0F3D2E', '#166534', '#4C956C', '#A8D5BA', '#2E7D5B', '#7FB894', '#d9a441'];
const MOIS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

const fmt = n => Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtMonth = m => {
  const [y, mo] = String(m).split('-');
  return `${MOIS[Number(mo) - 1] || mo} ${y}`;
};

const tooltipStyle = {
  borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(15,61,46,.15)', padding: '10px 14px',
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard')
      .then(res => setData(res.data))
      .catch(() => setError('Impossible de charger le tableau de bord.'));
  }, []);

  const exportPdf = async () => {
    try {
      const res = await api.get('/export/pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rapport-budget.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Erreur lors de l'export PDF.");
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Chargement...</p>;

  const monthly = (data.monthly || []).map(m => ({ ...m, label: fmtMonth(m.month) }));
  const categories = data.by_category || [];
  const totalCat = categories.reduce((s, c) => s + c.total, 0);
  const revenus = Number(data.total_revenus || 0);
  const taux = revenus > 0 ? Math.round((Number(data.solde) / revenus) * 100) : 0;

  return (
    <div>
      <div className="row-between">
        <h2>Tableau de bord</h2>
        <button className="btn" onClick={exportPdf}>⬇ Exporter en PDF</button>
      </div>

      {(data.alerts || []).map((a, i) => (
        <p key={i} className="warning">⚠ {a}</p>
      ))}

      <div className="stats">
        <div className="card stat stat-revenus">
          <span>Revenus</span>
          <strong className="revenu">{fmt(data.total_revenus)} DH</strong>
        </div>
        <div className="card stat stat-depenses">
          <span>Dépenses</span>
          <strong className="depense">{fmt(data.total_depenses)} DH</strong>
        </div>
        <div className="card stat stat-solde">
          <span>Solde</span>
          <strong>{fmt(data.solde)} DH</strong>
        </div>
        <div className="card stat stat-taux">
          <span>Taux d'épargne</span>
          <strong>{taux} %</strong>
        </div>
      </div>

      <div className="charts">
        <div className="card chart-card">
          <h3>Revenus et dépenses par mois</h3>
          {monthly.length === 0 ? <p className="muted">Pas encore de données.</p> : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthly} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6F2EA" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#6b8279', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b8279', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F9FCF8' }} formatter={v => `${fmt(v)} DH`} />
                <Legend iconType="circle" />
                <Bar dataKey="revenus" name="Revenus" fill="#166534" radius={[8, 8, 0, 0]} maxBarSize={32} />
                <Bar dataKey="depenses" name="Dépenses" fill="#e0766b" radius={[8, 8, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card chart-card">
          <h3>Dépenses par catégorie</h3>
          {categories.length === 0 ? <p className="muted">Pas encore de données.</p> : (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie data={categories} dataKey="total" nameKey="name"
                      innerRadius={68} outerRadius={100} paddingAngle={3} stroke="none">
                      {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={v => `${fmt(v)} DH`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <small>Total</small>
                  <strong>{fmt(totalCat)}</strong>
                  <small>DH</small>
                </div>
              </div>
              <ul className="legend">
                {categories.map((c, i) => (
                  <li key={c.name}>
                    <span className="dot" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="legend-name">{c.name}</span>
                    <span className="legend-val">
                      {fmt(c.total)} DH <em>{totalCat > 0 ? Math.round((c.total / totalCat) * 100) : 0}%</em>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
