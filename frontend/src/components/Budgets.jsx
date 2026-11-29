import { useEffect, useState } from 'react';
import api from '../api';
import Icon from './Icon';
import './Hints.css';

const now = new Date();
const emptyForm = () => ({ category_id: '', amount_limit: '', month: now.getMonth() + 1, year: now.getFullYear() });
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const fmt = n => Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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
      <div className="page-head">
        <div>
          <h2 className="page-title">Budgets</h2>
          <p className="page-sub">Fixez une limite mensuelle par catégorie et suivez votre consommation.</p>
        </div>
      </div>

      {/* ----- Formulaire ----- */}
      <div className="card">
        <h3><Icon name="target" size={18} /> {editId ? 'Modifier le budget' : 'Nouveau budget'}</h3>
        <p className="form-intro">Vous recevrez une alerte quand vos dépenses approchent de la limite (80 %) ou la dépassent.</p>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid form-grid-4">
            <div className="field">
              <label htmlFor="b-cat">Catégorie à surveiller</label>
              <select id="b-cat" name="category_id" value={form.category_id} onChange={handleChange} required>
                <option value="">-- Choisir --</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <small className="hint">Uniquement les catégories de dépenses.</small>
            </div>
            <div className="field">
              <label htmlFor="b-max">Montant maximum (DH)</label>
              <input id="b-max" name="amount_limit" type="number" step="0.01" min="1" placeholder="Ex : 1000"
                value={form.amount_limit} onChange={handleChange} required />
              <small className="hint">La limite à ne pas dépasser.</small>
            </div>
            <div className="field">
              <label htmlFor="b-month">Mois concerné</label>
              <select id="b-month" name="month" value={form.month} onChange={handleChange}>
                {MOIS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
              <small className="hint">Le budget est valable pour ce mois.</small>
            </div>
            <div className="field">
              <label htmlFor="b-year">Année</label>
              <input id="b-year" name="year" type="number" min="2000" max="2100" value={form.year} onChange={handleChange} required />
              <small className="hint">Ex : {now.getFullYear()}</small>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit">{editId ? 'Mettre à jour' : 'Ajouter le budget'}</button>
            {editId && <button type="button" className="btn btn-secondary" onClick={() => { setEditId(null); setForm(emptyForm()); }}>Annuler</button>}
          </div>
        </form>
      </div>

      {/* ----- Liste ----- */}
      <h3 className="section-title">Mes budgets</h3>
      {budgets.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon"><Icon name="target" size={34} /></div>
          <h3>Aucun budget</h3>
          <p className="muted">Créez votre premier budget pour recevoir des alertes.</p>
        </div>
      ) : (
        <div className="budget-grid">
          {budgets.map(b => {
            const spent = Number(b.spent || 0);
            const limit = Number(b.amount_limit);
            const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
            const over = spent > limit;
            const warn = !over && pct >= 80;
            return (
              <div key={b.id} className={`card budget-card ${over ? 'is-over' : warn ? 'is-warn' : ''}`}>
                <div className="row-between">
                  <div>
                    <strong className="budget-cat">{b.category?.name}</strong>
                    <small className="muted">{MOIS[b.month - 1]} {b.year}</small>
                  </div>
                  <span className={`badge ${over ? 'badge-depense' : warn ? 'badge-warn' : 'badge-revenu'}`}>
                    {over ? 'Dépassé' : warn ? 'Attention' : 'OK'}
                  </span>
                </div>
                <div className="progress"><div className={over ? 'bar over' : 'bar'} style={{ width: `${Math.min(100, pct)}%` }} /></div>
                <div className="row-between budget-nums">
                  <span><strong>{fmt(spent)}</strong> / {fmt(limit)} DH</span>
                  <span className="muted">{pct}%</span>
                </div>
                {over && <p className="over-text">Dépassement de {fmt(spent - limit)} DH</p>}
                <div className="budget-actions">
                  <button className="icon-btn" title="Modifier" onClick={() => modifier(b)}><Icon name="edit" size={16} /></button>
                  <button className="icon-btn icon-danger" title="Supprimer" onClick={() => supprimer(b.id)}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
