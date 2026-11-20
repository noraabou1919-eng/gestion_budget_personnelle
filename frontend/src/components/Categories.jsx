import { useEffect, useState } from 'react';
import api from '../api';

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
    } catch {
      setError('Suppression impossible.');
    }
  };

  return (
    <div>
      <div className="card">
        <h2>{editId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Nom</label>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <label>Type</label>
          <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            <option value="depense">Dépense</option>
            <option value="revenu">Revenu</option>
          </select>
          <button className="btn" type="submit">{editId ? 'Mettre à jour' : 'Ajouter'}</button>
          {editId && <button type="button" className="btn btn-secondary" onClick={annuler}>Annuler</button>}
        </form>
      </div>

      <div className="card">
        <h2>Mes catégories</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Type</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className={c.type}>{c.type === 'revenu' ? 'Revenu' : 'Dépense'}</td>
                  <td className="actions">
                    <button className="btn btn-small" onClick={() => modifier(c)}>Modifier</button>
                    <button className="btn btn-danger btn-small" onClick={() => supprimer(c.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && <tr><td colSpan="3">Aucune catégorie.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
