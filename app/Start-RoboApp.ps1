# Launch Project ROBO web app (dev mode)
$ErrorActionPreference = 'Stop'
$appRoot = $PSScriptRoot

$wingetLinks = Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Links'
if (Test-Path $wingetLinks) {
    $env:Path = "$wingetLinks;$env:Path"
}

Set-Location $appRoot
if (-not (Test-Path 'node_modules')) {
    Write-Host 'Installing dependencies...'
    npm install
}

Write-Host 'Starting Project ROBO at http://localhost:5173'
npm run dev
