import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Icon from './Icon';
import './TransactionList.css';

const fmt = n => Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = d => {
  const [y, m, j] = String(d).slice(0, 10).split('-');
  return `${j}/${m}/${y}`;
};
const EMPTY = { search: '', type: '', category_id: '', date_from: '', date_to: '' };

export default function TransactionList() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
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
        setTotal(res.data.total ?? res.data.data.length);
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
      setTotal(total - 1);
    } catch {
      setError('Suppression impossible.');
    }
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div>
      <div className="page-head">
        <div>
          <h2 className="page-title">Transactions</h2>
          <p className="page-sub">Consultez, recherchez et gérez tous vos mouvements d'argent.</p>
        </div>
        <div className="page-actions">
          <Link className="btn" to="/ajouter"><Icon name="plus" size={16} /> Nouvelle transaction</Link>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {/* ----- Recherche et filtres ----- */}
      <div className="card">
        <h3><Icon name="search" size={18} /> Rechercher et filtrer</h3>
        <p className="filters-hint">Renseignez un ou plusieurs champs : la liste se met à jour automatiquement.</p>

        <div className="filters-grid">
          <div className="filter-field">
            <label htmlFor="f-search">Recherche par description</label>
            <input id="f-search" name="search" placeholder="Ex : loyer, courses..." value={filters.search} onChange={handleFilter} />
          </div>
          <div className="filter-field">
            <label htmlFor="f-type">Type de transaction</label>
            <select id="f-type" name="type" value={filters.type} onChange={handleFilter}>
              <option value="">Tous les types</option>
              <option value="revenu">Revenus (entrées d'argent)</option>
              <option value="depense">Dépenses (sorties d'argent)</option>
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="f-cat">Catégorie</label>
            <select id="f-cat" name="category_id" value={filters.category_id} onChange={handleFilter}>
              <option value="">Toutes les catégories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="f-from">Date de début</label>
            <input id="f-from" name="date_from" type="date" value={filters.date_from} onChange={handleFilter} />
            <small>Afficher à partir de cette date</small>
          </div>
          <div className="filter-field">
            <label htmlFor="f-to">Date de fin</label>
            <input id="f-to" name="date_to" type="date" value={filters.date_to} onChange={handleFilter} />
            <small>Afficher jusqu'à cette date</small>
          </div>
        </div>

        <div className="filters-actions">
          <span className="result-count"><strong>{total}</strong> transaction{total > 1 ? 's' : ''} trouvée{total > 1 ? 's' : ''}</span>
          {hasFilters && (
            <button className="btn btn-secondary btn-small" type="button"
              onClick={() => { setFilters(EMPTY); setPage(1); }}>Réinitialiser les filtres</button>
          )}
        </div>
      </div>

      {/* ----- Liste ----- */}
      <div className="card">
        {transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Icon name="inbox" size={34} /></div>
            <h3>Aucune transaction</h3>
            <p className="muted">{hasFilters ? 'Aucun résultat pour ces filtres.' : 'Ajoutez votre première transaction pour commencer.'}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Description</th><th>Catégorie</th><th>Type</th><th className="num">Montant</th><th></th></tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.id}>
                    <td>{fmtDate(t.date)}</td>
                    <td>{t.description || <span className="muted">—</span>}</td>
                    <td><span className="chip">{t.category?.name}</span></td>
                    <td><span className={`badge badge-${t.type}`}>{t.type === 'revenu' ? 'Revenu' : 'Dépense'}</span></td>
                    <td className={`num ${t.type}`}>{t.type === 'revenu' ? '+' : '−'} {fmt(t.amount)} DH</td>
                    <td className="actions">
                      <Link className="icon-btn" to={`/modifier/${t.id}`} title="Modifier"><Icon name="edit" size={16} /></Link>
                      <button className="icon-btn icon-danger" title="Supprimer" onClick={() => supprimer(t.id)}>
                        <Icon name="trash" size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <button className="btn btn-small btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Précédent</button>
          <span>Page <strong>{page}</strong> sur {lastPage}</span>
          <button className="btn btn-small btn-secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Suivant →</button>
        </div>
      </div>
    </div>
  );
}
