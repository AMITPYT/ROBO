import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Dashboard({ refreshKey, onNavigate }) {
  const [stats, setStats] = useState({
    tasks: 0,
    ready: 0,
    submitted: 0,
    checklist: 0,
    checklistTotal: 0,
  });
  const [readyFiles, setReadyFiles] = useState([]);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    Promise.all([
      api.tasks(),
      api.readyFiles(),
      api.submissions(),
      api.checklist(),
      api.health(),
    ]).then(([tasks, ready, subs, checklist, h]) => {
      const rows = subs.rows || [];
      setStats({
        tasks: tasks.tasks?.length || 0,
        ready: ready.length,
        submitted: rows.filter((r) => r.submitted_date).length,
        checklist: checklist.items?.filter((i) => i.done).length || 0,
        checklistTotal: checklist.items?.length || 0,
      });
      setReadyFiles(ready.slice(0, 5));
      setHealth(h);
    });
  }, [refreshKey]);

  const checklistPct =
    stats.checklistTotal > 0
      ? Math.round((stats.checklist / stats.checklistTotal) * 100)
      : 0;

  return (
    <>
      <h2 className="page-title">Dashboard</h2>
      <p className="page-desc">
        Manage egocentric POV recordings for Project ROBO — backup, validate, and prepare SROT submissions.
      </p>

      <div className="stats-row">
        <div className="stat-card">
          <div className="value">{stats.tasks}</div>
          <div className="label">Assigned tasks</div>
        </div>
        <div className="stat-card">
          <div className="value">{stats.ready}</div>
          <div className="label">Ready to upload</div>
        </div>
        <div className="stat-card">
          <div className="value">{stats.submitted}</div>
          <div className="label">Submitted on SROT</div>
        </div>
        <div className="stat-card">
          <div className="value">{checklistPct}%</div>
          <div className="label">Checklist complete</div>
        </div>
      </div>

      <div className="card">
        <h3>Quick actions</h3>
        <div className="btn-row">
          <button type="button" className="btn-primary" onClick={() => onNavigate('prepare')}>
            Prepare new video
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate('tasks')}>
            Add task from SROT
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate('checklist')}>
            Open QA checklist
          </button>
        </div>
      </div>

      {health?.ffprobe !== 'available' && (
        <div className="alert info" style={{ marginTop: '1rem' }}>
          Install FFmpeg for automated validation:{' '}
          <code className="mono">winget install Gyan.FFmpeg</code>
        </div>
      )}

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Files ready for SROT</h3>
        {readyFiles.length === 0 ? (
          <p className="empty">No files in 02_ready_to_submit yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Size</th>
                  <th>Modified</th>
                </tr>
              </thead>
              <tbody>
                {readyFiles.map((f) => (
                  <tr key={f.name}>
                    <td className="mono">{f.name}</td>
                    <td>{f.sizeMb} MB</td>
                    <td>{new Date(f.modified).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
