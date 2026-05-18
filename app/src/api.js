const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export const api = {
  health: () => request('/health'),
  specs: () => request('/specs'),
  submissions: () => request('/submissions'),
  updateSubmission: (taskId, body) =>
    request(`/submissions/${encodeURIComponent(taskId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  tasks: () => request('/tasks'),
  saveTask: (body) =>
    request('/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  deleteTask: (taskId) =>
    request(`/tasks/${encodeURIComponent(taskId)}`, { method: 'DELETE' }),
  checklist: () => request('/checklist'),
  saveChecklist: (body) =>
    request('/checklist', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  resetChecklist: () => request('/checklist/reset', { method: 'POST' }),
  readyFiles: () => request('/ready-files'),
  validateFile: async (file, taskId) => {
    const fd = new FormData();
    fd.append('video', file);
    if (taskId) fd.append('taskId', taskId);
    const res = await fetch(`${BASE}/validate`, { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  },
  prepare: async (file, { taskId, environmentType, prompt }) => {
    const fd = new FormData();
    fd.append('video', file);
    fd.append('taskId', taskId);
    fd.append('environmentType', environmentType || '');
    fd.append('prompt', prompt || '');
    const res = await fetch(`${BASE}/prepare`, { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  },
};
