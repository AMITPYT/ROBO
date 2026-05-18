import { useEffect, useState } from 'react';
import { api } from '../api';
import FileDropZone from '../components/FileDropZone';
import ValidationResult from '../components/ValidationResult';

const ENVIRONMENTS = ['home', 'office', 'warehouse', 'workshop', 'outdoor'];

export default function PreparePage({ onDone }) {
  const [file, setFile] = useState(null);
  const [taskId, setTaskId] = useState('ROBO_TID0000001');
  const [environment, setEnvironment] = useState('home');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    api.tasks().then((d) => setTasks(d.tasks || []));
  }, []);

  const applyTask = (t) => {
    setTaskId(t.taskId);
    setEnvironment(t.environment || 'home');
    setPrompt(t.prompt || '');
  };

  const handlePrepare = async () => {
    setError('');
    setResult(null);
    if (!file) {
      setError('Select a video file from your camera.');
      return;
    }
    if (!/^ROBO_TID\d+$/.test(taskId)) {
      setError('Task ID must match ROBO_TID0000000 format.');
      return;
    }
    setLoading(true);
    try {
      const data = await api.prepare(file, { taskId, environmentType: environment, prompt });
      setResult(data);
      onDone?.();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="page-title">Prepare &amp; Submit</h2>
      <p className="page-desc">
        Upload your camera export. We back up the original, rename to your Task ID, validate specs, and log the submission.
      </p>

      {tasks.length > 0 && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h3>Load from saved task</h3>
          <select
            value=""
            onChange={(e) => {
              const t = tasks.find((x) => x.taskId === e.target.value);
              if (t) applyTask(t);
            }}
          >
            <option value="">Select a task…</option>
            {tasks.map((t) => (
              <option key={t.taskId} value={t.taskId}>
                {t.taskId} — {t.environment}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="card">
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="taskId">Task ID (from SROT)</label>
            <input
              id="taskId"
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              placeholder="ROBO_TID0000001"
              className="mono"
            />
          </div>
          <div className="form-group">
            <label htmlFor="env">Environment</label>
            <select id="env" value={environment} onChange={(e) => setEnvironment(e.target.value)}>
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="prompt">Task prompt / description (for your records &amp; SROT metadata)</label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Prepare breakfast in home kitchen — natural continuous workflow"
          />
        </div>

        <FileDropZone file={file} onFile={setFile} />

        <div className="btn-row">
          <button type="button" className="btn-primary" disabled={loading} onClick={handlePrepare}>
            {loading && <span className="spinner" />}
            {loading ? 'Processing…' : 'Backup, rename & validate'}
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}

        {result && (
          <>
            <div className="alert success" style={{ marginTop: '1rem' }}>
              <strong>Ready file:</strong>{' '}
              <span className="mono">{result.finalPath}</span>
              <br />
              <strong>Backup:</strong> <span className="mono">{result.backupPath}</span>
            </div>
            <ValidationResult result={result.validation} />
            {result.validation?.automatedPass && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '1rem' }}>
                Next: upload <span className="mono">{result.finalName}</span> to SROT, then mark submitted in Submission Log.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}
