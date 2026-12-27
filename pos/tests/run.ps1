# Pruebas del POS. Antes: pos/start.ps1 sin STRIPE_SECRET_KEY (usa el simulador).
$pos = Split-Path $PSScriptRoot -Parent
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$failures = @()

Write-Host '== 1. Unitarias (Blood) y muestras de QR =='
podman run --rm -v blood-cache:/root/.cache -v "${pos}:/work" blood:0.0.23 sh -c "blood pkg fetch && blood test 2>&1 && blood run pos.samples.main 2>&1"
if ($LASTEXITCODE -ne 0) { $failures += 'unitarias' }

Write-Host '== 2. Navegador (Playwright) =='
Push-Location $PSScriptRoot
if (-not (Test-Path node_modules)) { npm ci; npx playwright install chromium }
npx playwright test
if ($LASTEXITCODE -ne 0) { $failures += 'navegador' }
Pop-Location

if ($failures) { Write-Host "FALLARON: $($failures -join ', ')"; exit 1 }
Write-Host 'TODO PASO.'
