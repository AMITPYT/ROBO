import { useEffect, useState } from 'react';
import { api } from '../api';

export default function ChecklistPage() {
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);

  const load = () =>
    api.checklist().then((d) => setItems(d.items || []));

  useEffect(() => {
    load();
  }, []);

  const toggle = async (id) => {
    const next = items.map((i) => (i.id === id ? { ...i, done: !i.done } : i));
    setItems(next);
    setSaving(true);
    try {
      await api.saveChecklist({ items: next });
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!confirm('Reset checklist to defaults?')) return;
    const d = await api.resetChecklist();
    setItems(d.items || []);
  };

  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  const phases = [...new Set(items.map((i) => i.phase))];

  return (
    <>
      <h2 className="page-title">QA Checklist</h2>
      <p className="page-desc">
        Complete every item before submitting on SROT. Progress is saved locally in your project folder.
      </p>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <strong>{done}</strong> / {items.length} complete ({pct}%)
            <div className="progress-bar">
              <div className="progress-inner" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <button type="button" className="btn-secondary" onClick={reset}>
            Reset checklist
          </button>
        </div>
        {saving && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Saving…</p>}
      </div>

      {phases.map((phase) => (
        <div className="card" key={phase} style={{ marginTop: '1rem' }}>
          <div className="phase-label">{phase}</div>
          <ul className="check-list">
            {items
              .filter((i) => i.phase === phase)
              .map((item) => (
                <li key={item.id} className="check-item">
                  <input
                    type="checkbox"
                    checked={!!item.done}
                    onChange={() => toggle(item.id)}
                    id={item.id}
                  />
                  <label htmlFor={item.id}>{item.label}</label>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </>
  );
}
