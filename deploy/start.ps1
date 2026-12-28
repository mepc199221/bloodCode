# Levanta el sitio de practica (8080) y la aplicacion web (8081).
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent

function Assert-Ok { if ($LASTEXITCODE -ne 0) { throw "Fallo un comando de Podman (codigo $LASTEXITCODE). Revisa: podman machine start" } }

podman image exists blood:0.0.23
if ($LASTEXITCODE -ne 0) {
    podman build -t blood:0.0.23 -f "$root/deploy/Containerfile.blood" "$root/deploy"; Assert-Ok
}
New-Item -ItemType Directory -Force "$root/videos/site" | Out-Null
podman pod rm -f --ignore practice | Out-Null; Assert-Ok
podman run -d --name site --pod new:practice -p 127.0.0.1:8080:8080 -p 127.0.0.1:8081:8081 -v "$root/deploy/pingap.toml:/etc/pingap.toml:ro" -v "$root/site:/site:ro" -v "$root/videos/site:/media/videos:ro" docker.io/vicanso/pingap:0.18.0 pingap -c /etc/pingap.toml | Out-Null; Assert-Ok
podman run -d --name web --pod practice -v blood-cache:/root/.cache -v "$root/crawler:/work" blood:0.0.23 sh -c "blood pkg fetch && blood run crawler.web.main" | Out-Null; Assert-Ok

Write-Host 'Compilando la aplicacion...'
foreach ($attempt in 1..90) {
    try {
        Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8081/ -TimeoutSec 3 | Out-Null
        Write-Host 'Listo: http://127.0.0.1:8081 (aplicacion) y http://127.0.0.1:8080 (sitio de practica)'
        exit 0
    } catch { Start-Sleep -Seconds 2 }
}
podman logs web
throw 'La aplicacion no respondio.'
