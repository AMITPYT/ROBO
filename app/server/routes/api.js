import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { v4 as uuidv4 } from 'uuid';
import { ENVIRONMENTS, PATHS, ROBO_ROOT, SPECS } from '../config.js';
import { validateVideo } from '../services/videoValidator.js';
import { prepareSubmission } from '../services/prepare.js';
import {
  ensureDirs,
  loadTasks,
  saveTasks,
  loadChecklist,
  saveChecklist,
  getDefaultChecklist,
  readSubmissionLog,
  updateSubmissionLog,
} from '../services/storage.js';
import { findFfprobe, platformInfo } from '../services/ffprobe.js';

const router = Router();
const upload = multer({
  dest: path.join(os.tmpdir(), 'robo-uploads'),
  limits: { fileSize: 8 * 1024 * 1024 * 1024 },
});

ensureDirs();

router.get('/health', async (_req, res) => {
  const ffprobe = await findFfprobe();
  res.json({
    ok: true,
    roboRoot: ROBO_ROOT,
    ffprobe: ffprobe ? 'available' : 'missing',
    paths: PATHS,
  });
});

router.get('/specs', (_req, res) => {
  res.json({
    environments: ENVIRONMENTS,
    specs: SPECS,
    paths: PATHS,
    rejectionCases: [
      'Unstable / shaky POV',
      'Handheld or tripod footage',
      'Staged or unnatural activity',
      'Missing or poor description',
      'Wrong environment tagging',
      'Idle footage or unclear task',
      'Wrong camera placement',
      'Below 720p or wrong format',
      'Wrong filename',
    ],
    acceptanceConditions: [
      'Clear, complete task flow',
      'Stable wearable POV',
      'Accurate metadata',
      'Realistic, natural activity',
    ],
  });
});

router.get('/submissions', (_req, res) => {
  res.json(readSubmissionLog());
});

router.patch('/submissions/:taskId', (req, res) => {
  const ok = updateSubmissionLog(req.params.taskId, req.body);
  if (!ok) return res.status(404).json({ error: 'Task not found in log' });
  res.json(readSubmissionLog());
});

router.get('/tasks', (_req, res) => {
  res.json(loadTasks());
});

router.post('/tasks', (req, res) => {
  const { taskId, environment, prompt, status = 'assigned' } = req.body;
  if (!SPECS.taskIdPattern.test(taskId)) {
    return res.status(400).json({ error: 'Invalid Task ID format' });
  }
  if (environment && !ENVIRONMENTS.includes(environment)) {
    return res.status(400).json({ error: 'Invalid environment' });
  }
  const data = loadTasks();
  const existing = data.tasks.find((t) => t.taskId === taskId);
  if (existing) {
    Object.assign(existing, { environment, prompt, status, updatedAt: new Date().toISOString() });
  } else {
    data.tasks.push({
      id: uuidv4(),
      taskId,
      environment: environment || '',
      prompt: prompt || '',
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  saveTasks(data);
  res.json(data);
});

router.delete('/tasks/:taskId', (req, res) => {
  const data = loadTasks();
  data.tasks = data.tasks.filter((t) => t.taskId !== req.params.taskId);
  saveTasks(data);
  res.json(data);
});

router.get('/checklist', (_req, res) => {
  const data = loadChecklist();
  if (!data.items?.length) {
    const fresh = { items: getDefaultChecklist() };
    saveChecklist(fresh);
    return res.json(fresh);
  }
  res.json(data);
});

router.put('/checklist', (req, res) => {
  saveChecklist(req.body);
  res.json(req.body);
});

router.post('/checklist/reset', (_req, res) => {
  const fresh = { items: getDefaultChecklist() };
  saveChecklist(fresh);
  res.json(fresh);
});

router.post('/validate', upload.single('video'), async (req, res) => {
  try {
    let filePath = req.body?.filePath;
    let cleanup = null;

    if (req.file) {
      filePath = req.file.path;
      cleanup = () => fs.unlinkSync(req.file.path);
    }

    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(400).json({ error: 'Provide uploaded video or filePath' });
    }

    const result = await validateVideo(filePath, {
      expectedTaskId: req.body?.taskId || null,
    });

    if (cleanup) cleanup();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/validate-path', async (req, res) => {
  try {
    const { filePath, taskId } = req.body;
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(400).json({ error: 'Valid filePath required' });
    }
    const result = await validateVideo(filePath, { expectedTaskId: taskId || null });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/prepare', upload.single('video'), async (req, res) => {
  try {
    const { taskId, environmentType, prompt, sourcePath } = req.body;
    let inputPath = sourcePath;

    if (req.file) {
      inputPath = req.file.path;
    }

    if (!inputPath || !fs.existsSync(inputPath)) {
      return res.status(400).json({ error: 'Upload a video or provide sourcePath' });
    }

    const result = await prepareSubmission({
      sourcePath: inputPath,
      taskId,
      environmentType: environmentType || '',
      prompt: prompt || '',
    });

    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch {
        /* temp cleanup */
      }
    }

    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/ready-files', (_req, res) => {
  ensureDirs();
  const files = fs.readdirSync(PATHS.submit).filter((f) => f.endsWith('.mp4'));
  const list = files.map((name) => {
    const full = path.join(PATHS.submit, name);
    const stat = fs.statSync(full);
    return {
      name,
      path: full,
      sizeMb: Math.round((stat.size / (1024 * 1024)) * 100) / 100,
      modified: stat.mtime.toISOString(),
    };
  });
  res.json(list);
});

router.get('/system', async (_req, res) => {
  res.json({
    ...platformInfo(),
    ffprobe: await findFfprobe(),
  });
});

export default router;
