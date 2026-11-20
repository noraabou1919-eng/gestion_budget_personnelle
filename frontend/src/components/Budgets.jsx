import { useEffect, useState } from 'react';
import api from '../api';

const now = new Date();
const emptyForm = () => ({ category_id: '', amount_limit: '', month: now.getMonth() + 1, year: now.getFullYear() });
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/budgets').then(res => setBudgets(res.data));
  useEffect(() => {
    load();
    api.get('/categories').then(res => setCategories(res.data.filter(c => c.type === 'depense')));
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/budgets/${editId}`, form);
      else await api.post('/budgets', form);
      setForm(emptyForm());
      setEditId(null);
      setError('');
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    }
  };

  const modifier = b => {
    setEditId(b.id);
    setForm({ category_id: b.category_id, amount_limit: b.amount_limit, month: b.month, year: b.year });
    window.scrollTo(0, 0);
  };

  const supprimer = async id => {
    if (!window.confirm('Supprimer ce budget ?')) return;
    await api.delete(`/budgets/${id}`);
    load();
  };

  return (
    <div>
      <div className="card">
        <h2>{editId ? 'Modifier le budget' : 'Nouveau budget'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Catégorie (dépense)</label>
          <select name="category_id" value={form.category_id} onChange={handleChange} required>
            <option value="">-- Choisir --</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label>Montant maximum (DH)</label>
          <input name="amount_limit" type="number" step="0.01" min="1" value={form.amount_limit} onChange={handleChange} required />
          <label>Mois</label>
          <select name="month" value={form.month} onChange={handleChange}>
            {MOIS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <label>Année</label>
          <input name="year" type="number" min="2000" max="2100" value={form.year} onChange={handleChange} required />
          <button className="btn" type="submit">{editId ? 'Mettre à jour' : 'Ajouter'}</button>
          {editId && <button type="button" className="btn btn-secondary" onClick={() => { setEditId(null); setForm(emptyForm()); }}>Annuler</button>}
        </form>
      </div>

      <div className="card">
        <h2>Mes budgets</h2>
        {budgets.length === 0 && <p className="muted">Aucun budget.</p>}
        {budgets.map(b => {
          const spent = Number(b.spent || 0);
          const limit = Number(b.amount_limit);
          const pct = Math.min(100, Math.round((spent / limit) * 100));
          const over = spent > limit;
          return (
            <div key={b.id} className="budget-item">
              <div className="row-between">
                <strong>{b.category?.name} — {MOIS[b.month - 1]} {b.year}</strong>
                <span className="actions">
                  <button className="btn btn-small" onClick={() => modifier(b)}>Modifier</button>
                  <button className="btn btn-danger btn-small" onClick={() => supprimer(b.id)}>Supprimer</button>
                </span>
              </div>
              <div className="progress"><div className={over ? 'bar over' : 'bar'} style={{ width: `${pct}%` }} /></div>
              <small>{spent.toFixed(2)} / {limit.toFixed(2)} DH ({pct}%)</small>
              {over && <p className="warning">⚠ Budget dépassé de {(spent - limit).toFixed(2)} DH</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
