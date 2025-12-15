import { useMemo } from 'react';
import { useAssets } from '../hooks/useAssets';

export function DashboardPage() {
  const { assets, isLoading, error } = useAssets();

  const stats = useMemo(() => {
    const byStatus = new Map<string, number>();
    const byType = new Map<string, number>();
    for (const a of assets) {
      byStatus.set(a.status, (byStatus.get(a.status) ?? 0) + 1);
      byType.set(a.type, (byType.get(a.type) ?? 0) + 1);
    }
    return { total: assets.length, byStatus, byType };
  }, [assets]);

  return (
    <>
      <div className="header">
        <div>
          <div style={{ fontWeight: 800, fontSize: 18 }}>Dashboard</div>
          <div style={{ color: 'var(--muted)' }}>Your live inventory snapshot.</div>
        </div>
      </div>

      <div style={{ padding: 18 }}>
        {isLoading ? <div className="kpi">Loading…</div> : null}
        {error ? <div className="kpi" style={{ borderColor: 'rgba(239,68,68,0.35)' }}>Error: {error}</div> : null}

        <div className="grid" style={{ marginTop: 12 }}>
          <div className="kpi">
            <div style={{ color: 'var(--muted)' }}>Total assets</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.total}</div>
          </div>
          <div className="kpi">
            <div style={{ color: 'var(--muted)' }}>In use</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.byStatus.get('in_use') ?? 0}</div>
          </div>
          <div className="kpi">
            <div style={{ color: 'var(--muted)' }}>In stock</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.byStatus.get('in_stock') ?? 0}</div>
          </div>
        </div>

        <div className="grid" style={{ marginTop: 12 }}>
          <div className="kpi">
            <div style={{ fontWeight: 700 }}>By status</div>
            <div style={{ marginTop: 8, color: 'var(--muted)' }}>
              {Array.from(stats.byStatus.entries())
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span>{k.replace('_', ' ')}</span>
                    <span style={{ color: 'var(--text)' }}>{v}</span>
                  </div>
                ))}
            </div>
          </div>
          <div className="kpi" style={{ gridColumn: 'span 2' }}>
            <div style={{ fontWeight: 700 }}>By type</div>
            <div style={{ marginTop: 8, color: 'var(--muted)', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              {Array.from(stats.byType.entries())
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span>{k}</span>
                    <span style={{ color: 'var(--text)' }}>{v}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
