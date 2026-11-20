import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import api from '../api';

const COLORS = ['#2c3e50', '#1e8449', '#c0392b', '#b9770e', '#2874a6', '#7d3c98', '#117a65'];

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
  if (!data) return <p>Chargement...</p>;

  const fmt = n => Number(n || 0).toFixed(2);

  return (
    <div>
      <div className="row-between">
        <h2>Tableau de bord</h2>
        <button className="btn" onClick={exportPdf}>Exporter en PDF</button>
      </div>

      {(data.alerts || []).map((a, i) => (
        <p key={i} className="warning">⚠ {a}</p>
      ))}

      <div className="stats">
        <div className="card stat"><span>Revenus</span><strong className="revenu">{fmt(data.total_revenus)} DH</strong></div>
        <div className="card stat"><span>Dépenses</span><strong className="depense">{fmt(data.total_depenses)} DH</strong></div>
        <div className="card stat"><span>Solde</span><strong>{fmt(data.solde)} DH</strong></div>
      </div>

      <div className="card">
        <h3>Revenus et dépenses par mois</h3>
        {(data.monthly || []).length === 0 ? <p className="muted">Pas encore de données.</p> : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.monthly}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenus" name="Revenus" fill="#1e8449" />
              <Bar dataKey="depenses" name="Dépenses" fill="#c0392b" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h3>Dépenses par catégorie</h3>
        {(data.by_category || []).length === 0 ? <p className="muted">Pas encore de données.</p> : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.by_category} dataKey="total" nameKey="name" outerRadius={100} label>
                {data.by_category.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
