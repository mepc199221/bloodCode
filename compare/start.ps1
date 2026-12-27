# Levanta la comparación (Preact + Go) en http://127.0.0.1:8083
# Lee el historial de precios del rastreador, sin modificarlo.
$ErrorActionPreference = 'Stop'
$compare = $PSScriptRoot
$root = Split-Path $compare -Parent

function Assert-Ok { if ($LASTEXITCODE -ne 0) { throw "Fallo un comando de Podman (codigo $LASTEXITCODE). Revisa: podman machine start" } }

podman image exists blood:0.0.23
if ($LASTEXITCODE -ne 0) {
    podman build -t blood:0.0.23 -f "$root/deploy/Containerfile.blood" "$root/deploy"; Assert-Ok
}
podman build -t blood-compare -f "$compare/Containerfile" "$compare"; Assert-Ok
New-Item -ItemType Directory -Force "$root/crawler/output" | Out-Null
podman rm -f --ignore compare | Out-Null; Assert-Ok
podman run -d --name compare -p 127.0.0.1:8083:8083 -v "$root/crawler/output:/data:ro" blood-compare | Out-Null; Assert-Ok

foreach ($attempt in 1..30) {
    try {
        Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8083/api/changes -TimeoutSec 3 | Out-Null
        Write-Host 'Listo: http://127.0.0.1:8083'
        exit 0
    } catch { Start-Sleep -Seconds 1 }
}
podman logs compare
throw 'La comparacion no respondio.'
