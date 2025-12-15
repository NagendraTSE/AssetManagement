import { NavLink, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { AssetsPage } from './pages/AssetsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <div className="container">
      <div className="shell">
        <aside className="card sidebar" aria-label="Sidebar">
          <div className="brand">
            <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(124, 92, 255, 0.25)', border: '1px solid var(--border)' }} />
            <div>
              <div style={{ fontWeight: 700, letterSpacing: 0.2 }}>AssetMgmt</div>
              <div className="badge">Offline-ready • IndexedDB</div>
            </div>
          </div>

          <nav className="nav" aria-label="Primary">
            <NavLink to="/" end>
              Dashboard
            </NavLink>
            <NavLink to="/assets">Assets</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </nav>

          <div style={{ marginTop: 14, padding: 12, borderRadius: 14, border: '1px solid var(--border)', background: 'var(--panel2)' }}>
            <div style={{ fontWeight: 650 }}>Tip</div>
            <small>Use Settings → Seed demo data if you want to explore quickly.</small>
          </div>
        </aside>

        <main className="card" aria-label="Main content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/assets" element={<AssetsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
