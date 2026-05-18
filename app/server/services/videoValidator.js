import path from 'path';
import { SPECS } from '../config.js';
import { probeVideo } from './ffprobe.js';

export async function validateVideo(filePath, options = {}) {
  const minHeight = options.minHeight ?? SPECS.minHeight;
  const minFps = options.minFps ?? SPECS.minFps;
  const expectedTaskId = options.expectedTaskId ?? null;

  const fileName = path.basename(filePath);
  const checks = [];

  const addCheck = (id, label, pass, detail = '') => {
    checks.push({ id, label, pass, detail });
  };

  addCheck('exists', 'File exists', true);

  const extOk = path.extname(filePath).toLowerCase() === '.mp4';
  addCheck('format', 'Format is MP4', extOk);

  const nameOk = SPECS.fileNamePattern.test(fileName);
  addCheck(
    'filename',
    'Filename matches ROBO_TID*.mp4',
    nameOk,
    nameOk ? fileName : `Expected ROBO_TID0000000.mp4, got ${fileName}`
  );

  if (expectedTaskId) {
    const expectedName = `${expectedTaskId}.mp4`;
    const taskNameOk = fileName === expectedName;
    addCheck(
      'task_match',
      `Filename matches Task ID (${expectedTaskId})`,
      taskNameOk
    );
  }

  let meta = null;
  try {
    meta = await probeVideo(filePath);
  } catch (err) {
    addCheck('ffprobe', 'Video metadata readable', false, err.message);
    return buildResult(checks, null, minHeight, minFps);
  }

  addCheck('ffprobe', 'Video metadata readable', true);

  const heightOk = meta.height >= minHeight;
  addCheck(
    'resolution',
    `Resolution >= ${minHeight}p`,
    heightOk,
    `${meta.width}×${meta.height}`
  );

  const fpsOk = meta.fps >= minFps - 0.5;
  addCheck(
    'fps',
    `Frame rate >= ${minFps} FPS`,
    fpsOk,
    `${meta.fps} FPS`
  );

  return buildResult(checks, meta, minHeight, minFps);
}

function buildResult(checks, meta, minHeight, minFps) {
  const automatedPass = checks.every((c) => c.pass);
  return {
    automatedPass,
    checks,
    meta,
    specs: { minHeight, minFps },
    manualChecks: [
      'Stable head-mounted wearable POV (not handheld/tripod)',
      'Natural activity matching task prompt',
      'Correct environment category',
      'No long idle or unclear task sections',
      'Complete metadata on SROT platform',
    ],
  };
}
