import { useEffect, useState } from 'react';
import { api } from '../api';

export default function SubmissionsPage({ refreshKey }) {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [submittedDate, setSubmittedDate] = useState('');
  const [notes, setNotes] = useState('');

  const load = () => api.submissions().then((d) => setRows(d.rows || []));

  useEffect(() => {
    load();
  }, [refreshKey]);

  const markSubmitted = async (taskId) => {
    const date = submittedDate || new Date().toISOString().slice(0, 10);
    await api.updateSubmission(taskId, {
      submitted_date: date,
      srot_notes: notes,
    });
    setEditing(null);
    setNotes('');
    load();
  };

  return (
    <>
      <h2 className="page-title">Submission Log</h2>
      <p className="page-desc">
        Track prepared and submitted videos. Mark submitted after uploading to SROT.
      </p>

      <div className="card">
        {rows.length === 0 ? (
          <p className="empty">No submissions logged yet. Prepare a video to add an entry.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task ID</th>
                  <th>Environment</th>
                  <th>Recorded</th>
                  <th>File</th>
                  <th>Validated</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.task_id}>
                    <td className="mono">{r.task_id}</td>
                    <td>{r.environment_type}</td>
                    <td>{r.recorded_date}</td>
                    <td className="mono">{r.filename}</td>
                    <td>{r.validation_passed}</td>
                    <td>{r.submitted_date || '—'}</td>
                    <td>
                      {!r.submitted_date && (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: '0.8rem', padding: '0.35rem 0.6rem' }}
                          onClick={() => {
                            setEditing(r.task_id);
                            setSubmittedDate(new Date().toISOString().slice(0, 10));
                          }}
                        >
                          Mark submitted
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {editing && (
          <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
            <h3>Mark {editing} as submitted</h3>
            <div className="grid-2">
              <div className="form-group">
                <label>Submitted date</label>
                <input type="date" value={submittedDate} onChange={(e) => setSubmittedDate(e.target.value)} />
              </div>
              <div className="form-group">
                <label>SROT notes</label>
                <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes" />
              </div>
            </div>
            <div className="btn-row">
              <button type="button" className="btn-primary" onClick={() => markSubmitted(editing)}>
                Save
              </button>
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
