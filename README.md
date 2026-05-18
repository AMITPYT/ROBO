# Project ROBO — Web App

Egocentric video data collection manager for SoftAge **Project ROBO** (SROT workflow).

## Features

- **Dashboard** — overview of tasks, ready files, submissions
- **Prepare & Submit** — upload camera export → backup → rename → validate → log
- **Validate Video** — check MP4 specs before upload
- **My Tasks** — save Task IDs and prompts from SROT
- **QA Checklist** — interactive pre-submission checklist
- **Submission Log** — track and mark SROT uploads
- **Guidelines** — project specs and acceptance criteria

## Requirements

- Node.js 18+
- [FFmpeg](https://ffmpeg.org/) (`winget install Gyan.FFmpeg`)

## Run (development)

```powershell
cd C:\Project\ROBO\app
npm install
npm run dev
```

- UI: http://localhost:5173
- API: http://localhost:3847

## Run (production build)

```powershell
npm run build
npm start
```

Open http://localhost:3847

## Folder layout

```
C:\Project\ROBO\
  01_backup_originals\     ← originals (auto)
  02_ready_to_submit\     ← renamed MP4s for SROT
  03_submitted_log\       ← CSV log
  data\                   ← tasks.json, checklist.json
  app\                     ← this web application
  scripts\                 ← legacy PowerShell tools
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Server + FFmpeg status |
| GET | `/api/specs` | Project specifications |
| POST | `/api/prepare` | multipart: video + taskId |
| POST | `/api/validate` | multipart: video |
| GET | `/api/submissions` | CSV log as JSON |
| PATCH | `/api/submissions/:taskId` | Update submitted date |
