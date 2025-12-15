import { useState } from 'react';
import { clearAll, seedDemoData } from '../../storage/assetsRepo';
import { useAssets } from '../hooks/useAssets';

export function SettingsPage() {
  const { refresh } = useAssets();
  const [msg, setMsg] = useState<string | null>(null);

  async function seed() {
    await seedDemoData();
    await refresh();
    setMsg('Seeded demo data.');
  }

  async function clear() {
    if (!confirm('This will remove all assets from local storage. Continue?')) return;
    await clearAll();
    await refresh();
    setMsg('Cleared all data.');
  }

  return (
    <>
      <div className="header">
        <div>
          <div style={{ fontWeight: 800, fontSize: 18 }}>Settings</div>
          <div style={{ color: 'var(--muted)' }}>Local-only demo app utilities.</div>
        </div>
      </div>

      <div style={{ padding: 18, display: 'grid', gap: 12 }}>
        {msg ? <div className="kpi">{msg}</div> : null}

        <div className="kpi">
          <div style={{ fontWeight: 750 }}>Demo data</div>
          <div style={{ color: 'var(--muted)', marginTop: 6 }}>Populate the database with a few realistic assets to explore the UI.</div>
          <div style={{ marginTop: 12 }}>
            <button className="btn primary" type="button" onClick={() => void seed()}>
              Seed demo data
            </button>
          </div>
        </div>

        <div className="kpi" style={{ borderColor: 'rgba(239,68,68,0.35)' }}>
          <div style={{ fontWeight: 750 }}>Danger zone</div>
          <div style={{ color: 'var(--muted)', marginTop: 6 }}>Clear all locally stored assets.</div>
          <div style={{ marginTop: 12 }}>
            <button className="btn danger" type="button" onClick={() => void clear()}>
              Clear all data
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
