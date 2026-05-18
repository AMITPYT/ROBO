import { useEffect, useState } from 'react';
import { api } from '../api';

const ENVIRONMENTS = ['home', 'office', 'warehouse', 'workshop', 'outdoor'];

export default function TasksPage({ refreshKey }) {
  const [tasks, setTasks] = useState([]);
  const [taskId, setTaskId] = useState('ROBO_TID0000001');
  const [environment, setEnvironment] = useState('home');
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState('assigned');
  const [message, setMessage] = useState('');

  const load = () => api.tasks().then((d) => setTasks(d.tasks || []));

  useEffect(() => {
    load();
  }, [refreshKey]);

  const save = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.saveTask({ taskId, environment, prompt, status });
      setMessage('Task saved.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm(`Delete task ${id}?`)) return;
    await api.deleteTask(id);
    load();
  };

  return (
    <>
      <h2 className="page-title">My Tasks</h2>
      <p className="page-desc">
        Store Task IDs and prompts from SROT so you can load them when preparing videos.
      </p>

      <form className="card" onSubmit={save}>
        <h3>Add / update task</h3>
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="t-id">Task ID</label>
            <input
              id="t-id"
              required
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              className="mono"
            />
          </div>
          <div className="form-group">
            <label htmlFor="t-env">Environment</label>
            <select id="t-env" value={environment} onChange={(e) => setEnvironment(e.target.value)}>
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="t-prompt">Prompt from SROT</label>
          <textarea id="t-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="t-status">Status</label>
          <select id="t-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="assigned">Assigned</option>
            <option value="recorded">Recorded</option>
            <option value="prepared">Prepared</option>
            <option value="submitted">Submitted</option>
          </select>
        </div>
        <button type="submit" className="btn-primary">
          Save task
        </button>
        {message && (
          <div className={`alert ${message.includes('saved') ? 'success' : 'error'}`} style={{ marginTop: '1rem' }}>
            {message}
          </div>
        )}
      </form>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Saved tasks</h3>
        {tasks.length === 0 ? (
          <p className="empty">No tasks yet. Add your first Task ID from SROT.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task ID</th>
                  <th>Environment</th>
                  <th>Status</th>
                  <th>Prompt</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.taskId}>
                    <td className="mono">{t.taskId}</td>
                    <td>{t.environment}</td>
                    <td>{t.status}</td>
                    <td style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.prompt || '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}
                        onClick={() => {
                          setTaskId(t.taskId);
                          setEnvironment(t.environment);
                          setPrompt(t.prompt);
                          setStatus(t.status);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem', marginLeft: 4 }}
                        onClick={() => remove(t.taskId)}
                      >
                        Delete
                      </button>
                    </td>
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
