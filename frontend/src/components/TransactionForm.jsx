import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

const today = () => new Date().toISOString().slice(0, 10);

export default function TransactionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ amount: '', type: 'depense', category_id: '', date: today(), description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data));
    if (id) {
      api.get(`/transactions/${id}`).then(res => {
        const t = res.data;
        setForm({
          amount: t.amount, type: t.type, category_id: t.category_id,
          date: String(t.date).slice(0, 10), description: t.description || '',
        });
      });
    }
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value, ...(name === 'type' ? { category_id: '' } : {}) }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (id) await api.put(`/transactions/${id}`, form);
      else await api.post('/transactions', form);
      navigate('/transactions');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    }
  };

  const options = categories.filter(c => c.type === form.type);

  return (
    <div className="card form-card">
      <h2>{id ? 'Modifier la transaction' : 'Ajouter une transaction'}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Type</label>
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="depense">Dépense</option>
          <option value="revenu">Revenu</option>
        </select>
        <label>Catégorie</label>
        <select name="category_id" value={form.category_id} onChange={handleChange} required>
          <option value="">-- Choisir --</option>
          {options.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {options.length === 0 && <p className="muted">Créez d'abord une catégorie de ce type.</p>}
        <label>Montant (DH)</label>
        <input name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={handleChange} required />
        <label>Date</label>
        <input name="date" type="date" value={form.date} onChange={handleChange} required />
        <label>Description</label>
        <input name="description" value={form.description} onChange={handleChange} />
        <button className="btn" type="submit">{id ? 'Mettre à jour' : 'Enregistrer'}</button>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/transactions')}>Annuler</button>
      </form>
    </div>
  );
}
