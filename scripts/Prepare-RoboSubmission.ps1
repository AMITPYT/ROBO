#Requires -Version 5.1
<#
.SYNOPSIS
  Copies a recorded video to backup, renames to Task ID, validates, and logs prep steps.
.PARAMETER SourceVideo
  Path to your camera export (any name).
.PARAMETER TaskId
  Assigned Task ID without extension, e.g. ROBO_TID0000001
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$SourceVideo,

    [Parameter(Mandatory = $true)]
    [string]$TaskId,

    [string]$EnvironmentType = '',

    [string]$RoboRoot = 'C:\Project\ROBO'
)

$ErrorActionPreference = 'Stop'

if ($TaskId -notmatch '^ROBO_TID\d+$') {
    throw "TaskId must match ROBO_TID0000000 format. Got: $TaskId"
}

if (-not (Test-Path -LiteralPath $SourceVideo)) {
    throw "Source video not found: $SourceVideo"
}

$backupDir = Join-Path $RoboRoot '01_backup_originals'
$submitDir = Join-Path $RoboRoot '02_ready_to_submit'
$scriptDir = Join-Path $RoboRoot 'scripts'

$timestamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$sourceItem = Get-Item -LiteralPath $SourceVideo
$backupName = "${TaskId}_original_${timestamp}$($sourceItem.Extension)"
$backupPath = Join-Path $backupDir $backupName

Copy-Item -LiteralPath $SourceVideo -Destination $backupPath -Force
Write-Host "Backup saved: $backupPath"

$finalName = "$TaskId.mp4"
$finalPath = Join-Path $submitDir $finalName

if ($sourceItem.Extension -ne '.mp4') {
    $ffprobe = Get-Command ffprobe -ErrorAction SilentlyContinue
    $ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
    if (-not $ffmpeg) {
        throw "Source is not MP4. Install FFmpeg to convert, or export MP4 from camera."
    }
    Write-Host "Converting to MP4..."
    & $ffmpeg.Source -y -i $SourceVideo -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 128k $finalPath
} else {
    Copy-Item -LiteralPath $SourceVideo -Destination $finalPath -Force
}

Write-Host "Ready file: $finalPath"
Write-Host "Running validation..."
& (Join-Path $scriptDir 'Validate-RoboVideo.ps1') -VideoPath $finalPath

if ($LASTEXITCODE -ne 0) {
    Write-Host "Fix validation failures before uploading to SROT." -ForegroundColor Red
    exit $LASTEXITCODE
}

$logPath = Join-Path $RoboRoot '03_submitted_log\submission_log.csv'
$date = Get-Date -Format 'yyyy-MM-dd'
$line = "`n$TaskId,$EnvironmentType,$date,$finalName,YES,," 
if (-not (Test-Path $logPath)) {
    'task_id,environment_type,recorded_date,filename,validation_passed,submitted_date,srot_notes' | Set-Content $logPath
}
Add-Content -Path $logPath -Value $line.TrimStart()
Write-Host "Logged prep row in submission_log.csv (update submitted_date after SROT upload)."
