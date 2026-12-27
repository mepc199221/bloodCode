# Ejecuta los tres niveles de prueba. Termina con error si alguno falla.
# Requiere haber arrancado antes: deploy/start.ps1
$root = Split-Path $PSScriptRoot -Parent
$reports = "$PSScriptRoot/reports"
New-Item -ItemType Directory -Force $reports | Out-Null
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$failures = @()
$blood = @('-v', 'blood-cache:/root/.cache', '-v', "$root/crawler:/work", 'blood:0.0.23', 'sh', '-c')

Write-Host '== 1. Unitarias (Blood) =='
podman run --rm @blood "blood pkg fetch && blood test 2>&1" | Tee-Object "$reports/unit.txt"
if ($LASTEXITCODE -ne 0) { $failures += 'unitarias' }

Write-Host '== 2. Integracion (rastreo del sitio local) =='
Remove-Item -Force "$root/crawler/output/books.csv" -ErrorAction SilentlyContinue
podman run --rm --pod practice @blood "blood pkg fetch && blood run 2>&1" | Tee-Object "$reports/integration.txt"
if ($LASTEXITCODE -ne 0 -or -not (Test-Path "$root/crawler/output/books.csv")) {
    $failures += 'integracion'
} else {
    $difference = Compare-Object (Get-Content -Encoding UTF8 "$PSScriptRoot/expected/books.csv") (Get-Content -Encoding UTF8 "$root/crawler/output/books.csv")
    if ($difference) { $difference | Out-String | Tee-Object -Append "$reports/integration.txt"; $failures += 'integracion' }
}

Write-Host '== 3. HTTP y navegador (Playwright) =='
Push-Location "$PSScriptRoot/e2e"
if (-not (Test-Path node_modules)) { npm ci; npx playwright install chromium }
npx playwright test
if ($LASTEXITCODE -ne 0) { $failures += 'navegador' }
Pop-Location

if ($failures) { Write-Host "FALLARON: $($failures -join ', '). Revisa tests/reports/"; exit 1 }
Write-Host 'TODO PASO. Reporte: tests/reports/html/index.html'
