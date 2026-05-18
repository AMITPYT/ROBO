#Requires -Version 5.1
<#
.SYNOPSIS
  Validates Project ROBO MP4 files against SoftAge QA specs before SROT upload.
.PARAMETER VideoPath
  Full path to the MP4 file (e.g. ROBO_TID0000001.mp4).
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$VideoPath,

    [int]$MinHeight = 720,
    [double]$MinFps = 30.0
)

$ErrorActionPreference = 'Stop'

function Find-Ffprobe {
    $cmd = Get-Command ffprobe -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $wingetPath = Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Links\ffprobe.exe'
    if (Test-Path $wingetPath) { return $wingetPath }
    $paths = @(
        'C:\ffmpeg\bin\ffprobe.exe',
        'C:\Program Files\ffmpeg\bin\ffprobe.exe'
    )
    foreach ($p in $paths) {
        if (Test-Path $p) { return $p }
    }
    return $null
}

function Test-TaskIdFileName {
    param([string]$Name)
    return $Name -match '^ROBO_TID\d+\.mp4$'
}

$results = [ordered]@{}
$allPass = $true

if (-not (Test-Path -LiteralPath $VideoPath)) {
    Write-Host "FAIL: File not found: $VideoPath" -ForegroundColor Red
    exit 1
}

$file = Get-Item -LiteralPath $VideoPath
$results['File exists'] = $true

# Extension
$extOk = $file.Extension -eq '.mp4'
$results["Format is MP4"] = $extOk
if (-not $extOk) { $allPass = $false }

# Naming
$nameOk = Test-TaskIdFileName -Name $file.Name
$results["Filename ROBO_TID*.mp4"] = $nameOk
if (-not $nameOk) {
    Write-Host "WARN: Rename to ROBO_TID0000000.mp4 (your assigned Task ID)" -ForegroundColor Yellow
    $allPass = $false
}

$ffprobe = Find-Ffprobe
if (-not $ffprobe) {
    Write-Host "FAIL: ffprobe not found. Install FFmpeg (winget install Gyan.FFmpeg) and reopen PowerShell." -ForegroundColor Red
    exit 1
}

$json = & $ffprobe -v quiet -print_format json -show_format -show_streams -i $file.FullName | ConvertFrom-Json
$video = $json.streams | Where-Object { $_.codec_type -eq 'video' } | Select-Object -First 1

if (-not $video) {
    Write-Host "FAIL: No video stream found." -ForegroundColor Red
    exit 1
}

$width = [int]$video.width
$height = [int]$video.height
$fps = 0.0
if ($video.avg_frame_rate -match '^(\d+)/(\d+)$') {
    $num = [double]$Matches[1]
    $den = [double]$Matches[2]
    if ($den -gt 0) { $fps = $num / $den }
}

$heightOk = $height -ge $MinHeight
$fpsOk = $fps -ge ($MinFps - 0.5)

$results["Resolution >= ${MinHeight}p ($width x $height)"] = $heightOk
$results["Frame rate >= $MinFps FPS ($([math]::Round($fps,2)))"] = $fpsOk

if (-not $heightOk) { $allPass = $false }
if (-not $fpsOk) { $allPass = $false }

$duration = [double]$json.format.duration
$sizeMb = [math]::Round($file.Length / 1MB, 2)

Write-Host ""
Write-Host "=== PROJECT ROBO — Video Validation ===" -ForegroundColor Cyan
Write-Host "File: $($file.FullName)"
Write-Host "Size: ${sizeMb} MB | Duration: $([math]::Round($duration,1)) sec"
Write-Host ""

foreach ($key in $results.Keys) {
    $ok = $results[$key]
    $label = if ($ok) { 'PASS' } else { 'FAIL' }
    $color = if ($ok) { 'Green' } else { 'Red' }
    Write-Host "  [$label] $key" -ForegroundColor $color
}

Write-Host ""
Write-Host "Manual checks still required before SROT upload:" -ForegroundColor Yellow
Write-Host "  - Stable head-mounted wearable POV (not handheld/tripod)"
Write-Host "  - Natural activity matching task prompt"
Write-Host "  - Correct environment category"
Write-Host "  - No long idle / unclear task sections"
Write-Host "  - Complete metadata on SROT platform"
Write-Host ""

if ($allPass) {
    Write-Host "AUTOMATED CHECKS: PASSED — safe to proceed to manual review and upload." -ForegroundColor Green
    exit 0
} else {
    Write-Host "AUTOMATED CHECKS: FAILED — fix issues before submitting." -ForegroundColor Red
    exit 1
}
