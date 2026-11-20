import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function TransactionList() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: '', type: '', category_id: '', date_from: '', date_to: '' });
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data));
  }, []);

  useEffect(() => {
    const params = { page };
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
    api.get('/transactions', { params })
      .then(res => {
        setTransactions(res.data.data);
        setLastPage(res.data.last_page);
        setError('');
      })
      .catch(() => setError('Impossible de charger les transactions.'));
  }, [filters, page]);

  const handleFilter = e => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const supprimer = async id => {
    if (!window.confirm('Supprimer cette transaction ?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions(transactions.filter(t => t.id !== id));
    } catch {
      setError('Suppression impossible.');
    }
  };

  return (
    <div>
      <div className="row-between">
        <h2>Mes transactions</h2>
        <Link className="btn" to="/ajouter">Ajouter une transaction</Link>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="card">
        <div className="toolbar">
          <input name="search" placeholder="Rechercher (description)..." value={filters.search} onChange={handleFilter} />
          <select name="type" value={filters.type} onChange={handleFilter}>
            <option value="">Tous les types</option>
            <option value="revenu">Revenu</option>
            <option value="depense">Dépense</option>
          </select>
          <select name="category_id" value={filters.category_id} onChange={handleFilter}>
            <option value="">Toutes les catégories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input name="date_from" type="date" value={filters.date_from} onChange={handleFilter} />
          <input name="date_to" type="date" value={filters.date_to} onChange={handleFilter} />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Description</th><th>Catégorie</th><th>Type</th><th>Montant</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id}>
                  <td>{t.date}</td>
                  <td>{t.description}</td>
                  <td>{t.category?.name}</td>
                  <td className={t.type}>{t.type === 'revenu' ? 'Revenu' : 'Dépense'}</td>
                  <td className={t.type}>{Number(t.amount).toFixed(2)} DH</td>
                  <td className="actions">
                    <Link className="btn btn-small" to={`/modifier/${t.id}`}>Modifier</Link>
                    <button className="btn btn-danger btn-small" onClick={() => supprimer(t.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && <tr><td colSpan="6">Aucune transaction.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button className="btn btn-small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
          <span>Page {page} / {lastPage}</span>
          <button className="btn btn-small" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Suivant</button>
        </div>
      </div>
    </div>
  );
}
