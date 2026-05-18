import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { PATHS, SPECS } from '../config.js';
import { validateVideo } from './videoValidator.js';
import { appendSubmissionLog, ensureDirs } from './storage.js';
import { findFfprobe } from './ffprobe.js';

const execFileAsync = promisify(execFile);

async function findFfmpeg() {
  const ffprobe = await findFfprobe();
  if (!ffprobe) return null;
  if (ffprobe === 'ffprobe') return 'ffmpeg';
  return ffprobe.replace(/ffprobe(\.exe)?$/i, 'ffmpeg$1');
}

export async function prepareSubmission({
  sourcePath,
  taskId,
  environmentType = '',
  prompt = '',
}) {
  if (!SPECS.taskIdPattern.test(taskId)) {
    throw new Error('Task ID must match ROBO_TID0000000 format.');
  }

  if (!fs.existsSync(sourcePath)) {
    throw new Error('Source video not found.');
  }

  ensureDirs();

  const sourceItem = path.parse(sourcePath);
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\..+/, '')
    .slice(0, 15);
  const backupName = `${taskId}_original_${timestamp}${sourceItem.ext}`;
  const backupPath = path.join(PATHS.backup, backupName);

  fs.copyFileSync(sourcePath, backupPath);

  const finalName = `${taskId}.mp4`;
  const finalPath = path.join(PATHS.submit, finalName);

  if (sourceItem.ext.toLowerCase() !== '.mp4') {
    const ffmpeg = await findFfmpeg();
    if (!ffmpeg) {
      throw new Error('Source is not MP4. Install FFmpeg to convert.');
    }
    await execFileAsync(ffmpeg, [
      '-y',
      '-i',
      sourcePath,
      '-c:v',
      'libx264',
      '-crf',
      '18',
      '-preset',
      'medium',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      finalPath,
    ]);
  } else {
    fs.copyFileSync(sourcePath, finalPath);
  }

  const validation = await validateVideo(finalPath, { expectedTaskId: taskId });

  if (validation.automatedPass) {
    const today = new Date().toISOString().slice(0, 10);
    appendSubmissionLog({
      task_id: taskId,
      environment_type: environmentType,
      recorded_date: today,
      filename: finalName,
      validation_passed: 'YES',
      submitted_date: '',
      srot_notes: '',
      prompt,
    });
  }

  return {
    backupPath,
    finalPath,
    finalName,
    validation,
  };
}
