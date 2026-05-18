import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import Dashboard from './pages/Dashboard';
import PreparePage from './pages/PreparePage';
import ValidatePage from './pages/ValidatePage';
import TasksPage from './pages/TasksPage';
import ChecklistPage from './pages/ChecklistPage';
import SubmissionsPage from './pages/SubmissionsPage';
import GuidelinesPage from './pages/GuidelinesPage';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '◉' },
  { id: 'prepare', label: 'Prepare & Submit', icon: '▶' },
  { id: 'validate', label: 'Validate Video', icon: '✓' },
  { id: 'tasks', label: 'My Tasks', icon: '☰' },
  { id: 'checklist', label: 'QA Checklist', icon: '☑' },
  { id: 'submissions', label: 'Submission Log', icon: '↗' },
  { id: 'guidelines', label: 'Guidelines', icon: '?' },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [health, setHealth] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth({ ffprobe: 'missing' }));
  }, [refreshKey]);

  const pages = {
    dashboard: <Dashboard refreshKey={refreshKey} onNavigate={setPage} />,
    prepare: <PreparePage onDone={refresh} />,
    validate: <ValidatePage />,
    tasks: <TasksPage refreshKey={refreshKey} />,
    checklist: <ChecklistPage />,
    submissions: <SubmissionsPage refreshKey={refreshKey} />,
    guidelines: <GuidelinesPage />,
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-tag">SoftAge · SROT</span>
          <h1>Project ROBO</h1>
          <p>Egocentric POV data collection</p>
        </div>

        <nav className="nav-links">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className={`status-pill ${health?.ffprobe === 'available' ? 'ok' : 'warn'}`}>
          <strong>System</strong>
          <br />
          FFmpeg: {health?.ffprobe === 'available' ? 'Ready' : 'Not found'}
          <br />
          <span className="mono" style={{ fontSize: '0.7rem', opacity: 0.8 }}>
            {health?.roboRoot?.slice(-24) || '…'}
          </span>
        </div>
      </aside>

      <main className="main">{pages[page]}</main>
    </div>
  );
}
