import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import type { Asset } from '../../domain/asset';
import { AssetForm } from '../components/AssetForm';
import { Modal } from '../components/Modal';
import { useAssets } from '../hooks/useAssets';

function fmtDate(s: string): string {
  if (!s) return '';
  const ms = Date.parse(s);
  if (Number.isNaN(ms)) return s;
  return format(new Date(ms), 'yyyy-MM-dd');
}

export function AssetsPage() {
  const { assets, isLoading, error, create, update, remove } = useAssets();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Asset | null>(null);
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter((a) =>
      [a.tag, a.name, a.type, a.status, a.serial, a.location, a.assignedTo]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }, [assets, query]);

  return (
    <>
      <div className="header">
        <div>
          <div style={{ fontWeight: 800, fontSize: 18 }}>Assets</div>
          <div style={{ color: 'var(--muted)' }}>Track inventory, ownership, and lifecycle.</div>
        </div>
        <div className="hstack">
          <input className="input" style={{ width: 280 }} placeholder="Search tag, name, assignee…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="btn primary" onClick={() => setCreating(true)} type="button">
            New asset
          </button>
        </div>
      </div>

      <div style={{ padding: 18 }}>
        {isLoading ? <div className="kpi">Loading…</div> : null}
        {error ? <div className="kpi" style={{ borderColor: 'rgba(239,68,68,0.35)' }}>Error: {error}</div> : null}

        <div style={{ overflowX: 'auto', borderRadius: 14, border: '1px solid var(--border)' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Name</th>
                <th>Type</th>
                <th>Status</th>
                <th>Assigned</th>
                <th>Location</th>
                <th>Warranty</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 700 }}>{a.tag}</td>
                  <td>
                    <div style={{ fontWeight: 650 }}>{a.name}</div>
                    <small>{a.serial ? `Serial: ${a.serial}` : '—'}</small>
                  </td>
                  <td>{a.type}</td>
                  <td>
                    <span className="badge">{a.status.replace('_', ' ')}</span>
                  </td>
                  <td>{a.assignedTo || '—'}</td>
                  <td>{a.location || '—'}</td>
                  <td>{a.warrantyEndDate ? fmtDate(a.warrantyEndDate) : '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="hstack" style={{ justifyContent: 'flex-end' }}>
                      <button className="btn" type="button" onClick={() => setEditing(a)}>
                        Edit
                      </button>
                      <button
                        className="btn danger"
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete ${a.tag}?`)) void remove(a.id);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ color: 'var(--muted)' }}>
                    No assets found. Create one with “New asset” or seed demo data in Settings.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {creating ? (
        <Modal title="New asset" onClose={() => setCreating(false)}>
          <AssetForm
            onCancel={() => setCreating(false)}
            onSubmit={async (input) => {
              await create(input);
              setCreating(false);
            }}
          />
        </Modal>
      ) : null}

      {editing ? (
        <Modal title={`Edit ${editing.tag}`} onClose={() => setEditing(null)}>
          <AssetForm
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={async (input) => {
              await update(editing.id, input);
              setEditing(null);
            }}
          />
        </Modal>
      ) : null}
    </>
  );
}
