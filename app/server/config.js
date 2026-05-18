import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROBO_ROOT = path.resolve(__dirname, '..', '..');
export const PATHS = {
  backup: path.join(ROBO_ROOT, '01_backup_originals'),
  submit: path.join(ROBO_ROOT, '02_ready_to_submit'),
  log: path.join(ROBO_ROOT, '03_submitted_log', 'submission_log.csv'),
  tasks: path.join(ROBO_ROOT, 'data', 'tasks.json'),
  checklist: path.join(ROBO_ROOT, 'data', 'checklist.json'),
};

export const SPECS = {
  minHeight: 720,
  minFps: 30,
  taskIdPattern: /^ROBO_TID\d+$/,
  fileNamePattern: /^ROBO_TID\d+\.mp4$/,
};

export const ENVIRONMENTS = [
  'home',
  'office',
  'warehouse',
  'workshop',
  'outdoor',
];
