import fs from 'fs';
import path from 'path';
import { PATHS } from '../config.js';

export function ensureDirs() {
  for (const dir of [PATHS.backup, PATHS.submit, path.dirname(PATHS.log), path.dirname(PATHS.tasks)]) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readJson(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {
    /* use fallback */
  }
  return fallback;
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export function loadTasks() {
  return readJson(PATHS.tasks, { tasks: [] });
}

export function saveTasks(data) {
  writeJson(PATHS.tasks, data);
}

export function loadChecklist() {
  return readJson(PATHS.checklist, { items: getDefaultChecklist() });
}

export function saveChecklist(data) {
  writeJson(PATHS.checklist, data);
}

export function getDefaultChecklist() {
  return [
    { id: 'srot_login', phase: 'Before recording', label: 'Logged in to SROT and selected project ROBO', done: false },
    { id: 'read_instructions', phase: 'Before recording', label: 'Read all project instructions on the platform', done: false },
    { id: 'task_id', phase: 'Before recording', label: 'Noted assigned Task ID (ROBO_TID format)', done: false },
    { id: 'environment', phase: 'Before recording', label: 'Noted environment category matches assignment', done: false },
    { id: 'prompt', phase: 'Before recording', label: 'Understood task prompt before recording', done: false },
    { id: 'camera_wearable', phase: 'Camera setup', label: 'Wearable POV: GoPro head mount or qualifying smart glasses', done: false },
    { id: 'camera_head', phase: 'Camera setup', label: 'Head-mounted (not handheld or tripod)', done: false },
    { id: 'camera_mp4', phase: 'Camera setup', label: 'Camera set to MP4, 720p+ (1080p/4K preferred), 30+ FPS', done: false },
    { id: 'camera_test', phase: 'Camera setup', label: 'Test clip: stable POV, hands visible, good lighting', done: false },
    { id: 'rec_natural', phase: 'During recording', label: 'Recorded naturally and continuously', done: false },
    { id: 'rec_stable', phase: 'During recording', label: 'Stable movement, no excessive shaking', done: false },
    { id: 'rec_lighting', phase: 'During recording', label: 'Good lighting and clear visibility', done: false },
    { id: 'rec_hands', phase: 'During recording', label: 'Hands and interacted objects visible when possible', done: false },
    { id: 'rec_no_idle', phase: 'During recording', label: 'No long idle periods or distractions', done: false },
    { id: 'post_backup', phase: 'After recording', label: 'Original backed up to 01_backup_originals', done: false },
    { id: 'post_rename', phase: 'After recording', label: 'File renamed to Task ID in 02_ready_to_submit', done: false },
    { id: 'post_validate', phase: 'After recording', label: 'Automated validation passed', done: false },
    { id: 'manual_qa', phase: 'Pre-submission', label: 'Manual QA: POV, activity, environment, metadata', done: false },
    { id: 'srot_upload', phase: 'Submit', label: 'Uploaded MP4 to SROT with correct filename', done: false },
    { id: 'log_updated', phase: 'Submit', label: 'Submission log updated with submitted date', done: false },
  ];
}

const CSV_HEADER =
  'task_id,environment_type,recorded_date,filename,validation_passed,submitted_date,srot_notes,prompt';

export function readSubmissionLog() {
  ensureDirs();
  if (!fs.existsSync(PATHS.log)) {
    return { header: CSV_HEADER.split(','), rows: [] };
  }
  const lines = fs.readFileSync(PATHS.log, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return { header: CSV_HEADER.split(','), rows: [] };
  const header = lines[0].split(',');
  const rows = lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    header.forEach((h, i) => {
      row[h.trim()] = values[i]?.trim() ?? '';
    });
    return row;
  });
  return { header, rows };
}

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function escapeCsv(value) {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function appendSubmissionLog(entry) {
  ensureDirs();
  const header = CSV_HEADER;
  if (!fs.existsSync(PATHS.log)) {
    fs.writeFileSync(PATHS.log, header + '\n', 'utf8');
  }
  const row = [
    entry.task_id,
    entry.environment_type,
    entry.recorded_date,
    entry.filename,
    entry.validation_passed,
    entry.submitted_date ?? '',
    entry.srot_notes ?? '',
    entry.prompt ?? '',
  ]
    .map(escapeCsv)
    .join(',');
  fs.appendFileSync(PATHS.log, row + '\n', 'utf8');
}

export function updateSubmissionLog(taskId, updates) {
  const { header, rows } = readSubmissionLog();
  const idx = rows.findIndex((r) => r.task_id === taskId);
  if (idx === -1) return false;
  Object.assign(rows[idx], updates);
  const lines = [
    header.join(','),
    ...rows.map((r) => header.map((h) => escapeCsv(r[h])).join(',')),
  ];
  fs.writeFileSync(PATHS.log, lines.join('\n') + '\n', 'utf8');
  return true;
}
