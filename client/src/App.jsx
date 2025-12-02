import { useCallback, useEffect, useMemo, useState } from 'react';
import SummaryCards from './components/SummaryCards';
import FilterBar from './components/FilterBar';
import AssetTable from './components/AssetTable';
import AssetForm from './components/AssetForm';
import './App.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
const DEFAULT_FILTERS = { type: '', status: '', search: '' };
const FALLBACK_TYPES = ['laptop', 'server', 'storage', 'firewall', 'network', 'peripheral', 'software', 'other'];
const FALLBACK_STATUSES = ['in_use', 'in_stock', 'repair', 'retired', 'disposed'];

function App() {
  const [assets, setAssets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [meta, setMeta] = useState({ types: [], statuses: [] });
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const availableTypes = meta.types?.length ? meta.types : FALLBACK_TYPES;
  const availableStatuses = meta.statuses?.length ? meta.statuses : FALLBACK_STATUSES;
  const formKey = `${editingAsset ? `asset-${editingAsset.id}` : 'new'}-${availableTypes.join('|')}-${availableStatuses.join('|')}`;

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }, [filters]);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/assets${queryString}`);
      if (!response.ok) throw new Error('Unable to load assets');
      const json = await response.json();
      setAssets(json.data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load assets');
    } finally {
      setLoading(false);
    }
  }, [queryString]);

  const fetchSummary = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/assets/summary`);
      if (!response.ok) throw new Error('Unable to load summary');
      const json = await response.json();
      setSummary(json.data);
    } catch (err) {
      setError((prev) => prev || err.message);
    }
  }, []);

  const fetchMeta = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/assets/meta`);
      if (!response.ok) throw new Error();
      const json = await response.json();
      setMeta(json.data || {});
    } catch {
      setMeta({ types: FALLBACK_TYPES, statuses: FALLBACK_STATUSES });
    }
  }, []);

  useEffect(() => {
    fetchMeta();
    fetchSummary();
  }, [fetchMeta, fetchSummary]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleCreateClick = () => {
    setEditingAsset(null);
    setShowForm(true);
  };

  const handleEdit = (asset) => {
    setEditingAsset(asset);
    setShowForm(true);
  };

  const handleDelete = async (asset) => {
    const confirmed = window.confirm(`Delete ${asset.name}? This cannot be undone.`);
    if (!confirmed) return;
    try {
      const response = await fetch(`${API_BASE}/assets/${asset.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete asset');
      await Promise.all([fetchAssets(), fetchSummary()]);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const method = editingAsset ? 'PUT' : 'POST';
      const url = editingAsset ? `${API_BASE}/assets/${editingAsset.id}` : `${API_BASE}/assets`;
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.message || 'Failed to save asset');
      }
      await Promise.all([fetchAssets(), fetchSummary()]);
      setShowForm(false);
      setEditingAsset(null);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">IT Asset Platform</p>
          <h1>Company asset inventory</h1>
          <p className="muted">Track laptops, servers, storage, firewalls and more.</p>
        </div>
        <button className="primary-button" onClick={handleCreateClick}>
          + Add asset
        </button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <SummaryCards summary={summary} />

      <section className="panel">
        <div className="panel-header">
          <h2>Assets</h2>
          <span className="muted">{assets.length} items</span>
        </div>
        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters({ ...DEFAULT_FILTERS })}
          types={availableTypes}
          statuses={availableStatuses}
        />
        <AssetTable assets={assets} loading={loading} onEdit={handleEdit} onDelete={handleDelete} />
      </section>

      {showForm && (
        <AssetForm
          key={formKey}
          initialData={editingAsset}
          types={availableTypes}
          statuses={availableStatuses}
          onSubmit={handleSubmit}
          onClose={() => setShowForm(false)}
          submitting={submitting}
        />
      )}
    </div>
  );
}

export default App;
