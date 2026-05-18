import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import os from 'os';

const execFileAsync = promisify(execFile);

const CANDIDATE_PATHS = [
  'ffprobe',
  path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'ffprobe.exe'),
  'C:\\ffmpeg\\bin\\ffprobe.exe',
  'C:\\Program Files\\ffmpeg\\bin\\ffprobe.exe',
];

let cachedFfprobe = null;

export async function findFfprobe() {
  if (cachedFfprobe) return cachedFfprobe;

  for (const candidate of CANDIDATE_PATHS) {
    if (candidate === 'ffprobe') {
      try {
        await execFileAsync('ffprobe', ['-version']);
        cachedFfprobe = 'ffprobe';
        return cachedFfprobe;
      } catch {
        continue;
      }
    }
    if (fs.existsSync(candidate)) {
      cachedFfprobe = candidate;
      return cachedFfprobe;
    }
  }

  return null;
}

export async function probeVideo(filePath) {
  const ffprobe = await findFfprobe();
  if (!ffprobe) {
    throw new Error(
      'ffprobe not found. Install FFmpeg: winget install Gyan.FFmpeg'
    );
  }

  const { stdout } = await execFileAsync(ffprobe, [
    '-v',
    'quiet',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    '-i',
    filePath,
  ]);

  const data = JSON.parse(stdout);
  const video = data.streams?.find((s) => s.codec_type === 'video');
  if (!video) {
    throw new Error('No video stream found in file.');
  }

  let fps = 0;
  const rate = video.avg_frame_rate || video.r_frame_rate || '0/1';
  const match = String(rate).match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (match) {
    const num = parseFloat(match[1]);
    const den = parseFloat(match[2]);
    if (den > 0) fps = num / den;
  }

  const stat = fs.statSync(filePath);

  return {
    width: parseInt(video.width, 10),
    height: parseInt(video.height, 10),
    fps: Math.round(fps * 100) / 100,
    duration: parseFloat(data.format?.duration || 0),
    sizeMb: Math.round((stat.size / (1024 * 1024)) * 100) / 100,
    codec: video.codec_name,
  };
}

export function platformInfo() {
  return {
    platform: os.platform(),
    roboRoot: process.env.ROBO_ROOT || '',
  };
}
