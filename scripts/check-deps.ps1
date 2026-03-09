#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Check for outdated dependencies and security vulnerabilities
.DESCRIPTION
    This script checks for:
    1. Outdated packages
    2. Security vulnerabilities
    3. Optionally shows package sizes
.EXAMPLE
    .\check-deps.ps1
#>

Write-Host "[Checking Dependencies...]" -ForegroundColor Cyan
Write-Host ""

# 1. Check for outdated packages
Write-Host "[Outdated Packages]" -ForegroundColor Yellow
Write-Host "=====================" -ForegroundColor Yellow
npm outdated
Write-Host ""

# 2. Security audit
Write-Host "[Security Audit]" -ForegroundColor Yellow
Write-Host "==================" -ForegroundColor Yellow
npm audit
Write-Host ""

# 3. List installed packages
Write-Host "[Installed Packages - Top Level]" -ForegroundColor Yellow
Write-Host "===================================" -ForegroundColor Yellow
npm list --depth=0
Write-Host ""

Write-Host "[Tips]" -ForegroundColor Cyan
Write-Host "  - To update safe packages: npm run deps:update-safe" -ForegroundColor White
Write-Host "  - To fix security issues: npm audit fix" -ForegroundColor White
Write-Host "  - For major updates: Use npm-check-updates (see DEPENDENCY_MANAGEMENT.md)" -ForegroundColor White
