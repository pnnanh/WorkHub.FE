#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Clean and reinstall all dependencies for WorkHub Frontend
.DESCRIPTION
    This script removes node_modules, package-lock.json, and dist folder,
    then performs a fresh npm install. Useful for troubleshooting dependency issues.
.EXAMPLE
    .\clean-install.ps1
#>

Write-Host "[Cleaning up old dependencies...]" -ForegroundColor Cyan

# Remove node_modules
if (Test-Path "node_modules") {
    Write-Host "  Removing node_modules folder..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "  [OK] node_modules removed" -ForegroundColor Green
}

# Remove package-lock.json
if (Test-Path "package-lock.json") {
    Write-Host "  Removing package-lock.json..." -ForegroundColor Yellow
    Remove-Item -Force "package-lock.json"
    Write-Host "  [OK] package-lock.json removed" -ForegroundColor Green
}

# Remove dist folder
if (Test-Path "dist") {
    Write-Host "  Removing dist folder..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "dist"
    Write-Host "  [OK] dist folder removed" -ForegroundColor Green
}

Write-Host ""
Write-Host "[Installing fresh dependencies...]" -ForegroundColor Cyan

# Run npm install
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "[SUCCESS] Dependencies installed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Run 'npm run lint' to check for linting errors" -ForegroundColor White
    Write-Host "  2. Run 'npm run test' to run tests" -ForegroundColor White
    Write-Host "  3. Run 'npm run dev' to start development server" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "[ERROR] Installation failed. Please check the error messages above." -ForegroundColor Red
    exit 1
}
