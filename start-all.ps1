# FutureHire AI Launcher
# This script starts both the Spring Boot backend and React frontend.

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "            Starting FutureHire AI Application            " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$ScriptDir = $PSScriptRoot
if (-not $ScriptDir) {
    $ScriptDir = $pwd.Path
}

# 1. Start Spring Boot Backend in a separate background powershell
Write-Host "[1/3] Spinning up Spring Boot API on http://localhost:8080..." -ForegroundColor Green
Start-Process powershell -WorkingDirectory "$ScriptDir\backend" -ArgumentList "-NoExit", "-Command", "cd '$ScriptDir\backend'; .\mvnw.cmd spring-boot:run"

# 2. Start Vite Dev server in a separate background powershell
Write-Host "[2/3] Spinning up React Web App on http://localhost:5173..." -ForegroundColor Green
Start-Process powershell -WorkingDirectory "$ScriptDir\frontend" -ArgumentList "-NoExit", "-Command", "cd '$ScriptDir\frontend'; npm run dev"

# 3. Wait for start and launch the browser
Write-Host "[3/3] Waiting for servers to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "Launching http://localhost:5173/ in your default browser..." -ForegroundColor Green
Start-Process "http://localhost:5173/"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "FutureHire AI is running! Check the separate shell windows." -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
