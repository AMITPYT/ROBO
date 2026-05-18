import { useState } from 'react';
import { api } from '../api';
import FileDropZone from '../components/FileDropZone';
import ValidationResult from '../components/ValidationResult';

export default function ValidatePage() {
  const [file, setFile] = useState(null);
  const [taskId, setTaskId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleValidate = async () => {
    setError('');
    setResult(null);
    if (!file) {
      setError('Select a video file.');
      return;
    }
    setLoading(true);
    try {
      const data = await api.validateFile(file, taskId || undefined);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="page-title">Validate Video</h2>
      <p className="page-desc">
        Check MP4 format, resolution (720p+), frame rate (30+ FPS), and filename before SROT upload.
      </p>

      <div className="card">
        <div className="form-group">
          <label htmlFor="v-task">Expected Task ID (optional)</label>
          <input
            id="v-task"
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            placeholder="ROBO_TID0000001"
            className="mono"
          />
        </div>

        <FileDropZone file={file} onFile={setFile} />

        <div className="btn-row">
          <button type="button" className="btn-primary" disabled={loading} onClick={handleValidate}>
            {loading && <span className="spinner" />}
            {loading ? 'Validating…' : 'Run validation'}
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}
        <ValidationResult result={result} />
      </div>
    </>
  );
}
