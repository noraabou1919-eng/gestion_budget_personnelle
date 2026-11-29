import { useEffect, useState } from 'react';
import api from '../api';
import Icon from './Icon';
import './Hints.css';

const empty = { name: '', type: 'depense' };

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/categories').then(res => setCategories(res.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/categories/${editId}`, form);
      else await api.post('/categories', form);
      setForm(empty);
      setEditId(null);
      setError('');
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    }
  };

  const modifier = c => {
    setEditId(c.id);
    setForm({ name: c.name, type: c.type });
    window.scrollTo(0, 0);
  };

  const annuler = () => { setEditId(null); setForm(empty); };

  const supprimer = async id => {
    if (!window.confirm('Supprimer cette catégorie ?')) return;
    try {
      await api.delete(`/categories/${id}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  const revenus = categories.filter(c => c.type === 'revenu');
  const depenses = categories.filter(c => c.type === 'depense');

  const renderRow = c => (
    <li key={c.id} className="row-item">
      <span className={`dot dot-${c.type}`} />
      <span className="row-name">{c.name}</span>
      <span className="actions">
        <button className="icon-btn" title="Modifier" onClick={() => modifier(c)}><Icon name="edit" size={16} /></button>
        <button className="icon-btn icon-danger" title="Supprimer" onClick={() => supprimer(c.id)}><Icon name="trash" size={16} /></button>
      </span>
    </li>
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <h2 className="page-title">Catégories</h2>
          <p className="page-sub">Organisez vos revenus et vos dépenses par catégorie.</p>
        </div>
      </div>

      <div className="split">
        {/* ----- Formulaire ----- */}
        <div className="card">
          <h3><Icon name="plus" size={18} /> {editId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h3>
          <p className="form-intro">Une catégorie regroupe des transactions du même genre.</p>
          {error && <p className="error">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="cat-name">Nom de la catégorie</label>
              <input id="cat-name" value={form.name} placeholder="Ex : Alimentation, Salaire..."
                onChange={e => setForm({ ...form, name: e.target.value })} required />
              <small className="hint">Le nom qui apparaîtra dans vos transactions.</small>
            </div>
            <div className="field">
              <label>Type de catégorie</label>
              <div className="segmented">
                <button type="button" className={form.type === 'depense' ? 'seg seg-depense' : 'seg'} onClick={() => setForm({ ...form, type: 'depense' })}>Dépense</button>
                <button type="button" className={form.type === 'revenu' ? 'seg seg-revenu' : 'seg'} onClick={() => setForm({ ...form, type: 'revenu' })}>Revenu</button>
              </div>
              <small className="hint">Dépense = argent qui sort · Revenu = argent qui entre.</small>
            </div>
            <div className="form-actions">
              <button className="btn" type="submit">{editId ? 'Mettre à jour' : 'Ajouter la catégorie'}</button>
              {editId && <button type="button" className="btn btn-secondary" onClick={annuler}>Annuler</button>}
            </div>
          </form>
        </div>

        {/* ----- Liste ----- */}
        <div className="card">
          <h3><Icon name="grid" size={18} /> Mes catégories</h3>
          {categories.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon"><Icon name="grid" size={30} /></div>
              <p className="muted">Aucune catégorie pour le moment.</p>
            </div>
          )}
          {depenses.length > 0 && (
            <>
              <p className="list-title">Dépenses <span className="count">{depenses.length}</span></p>
              <ul className="row-list">{depenses.map(renderRow)}</ul>
            </>
          )}
          {revenus.length > 0 && (
            <>
              <p className="list-title">Revenus <span className="count">{revenus.length}</span></p>
              <ul className="row-list">{revenus.map(renderRow)}</ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
