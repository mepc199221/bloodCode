# Levanta el punto de venta en http://127.0.0.1:8082 (pod "pos").
# Para usar Stripe en modo de prueba, antes: $env:STRIPE_SECRET_KEY = 'sk_test_...'
$ErrorActionPreference = 'Stop'
$pos = $PSScriptRoot
$root = Split-Path $pos -Parent

function Assert-Ok { if ($LASTEXITCODE -ne 0) { throw "Fallo un comando de Podman (codigo $LASTEXITCODE). Revisa: podman machine start" } }

if ($env:STRIPE_SECRET_KEY -and $env:STRIPE_SECRET_KEY -notmatch '^(sk|rk)_test_') {
    throw 'STRIPE_SECRET_KEY no es una clave de prueba. No se arranca.'
}
podman image exists blood:0.0.23
if ($LASTEXITCODE -ne 0) {
    podman build -t blood:0.0.23 -f "$root/deploy/Containerfile.blood" "$root/deploy"; Assert-Ok
}
# Carpetas del rastreador que el POS lee (solo lectura).
New-Item -ItemType Directory -Force "$root/crawler/captures", "$root/crawler/output/real" | Out-Null
New-Item -ItemType Directory -Force "$root/videos/site" | Out-Null
podman pod rm -f --ignore pos | Out-Null; Assert-Ok
podman run -d --name pos-pingap --pod new:pos -p 127.0.0.1:8082:8082 -v "$pos/pingap.toml:/etc/pingap.toml:ro" -v "$root/videos/site:/media/videos:ro" docker.io/vicanso/pingap:0.18.0 pingap -c /etc/pingap.toml | Out-Null; Assert-Ok
# La clave se hereda del entorno: no aparece en la linea de comandos.
podman run -d --name pos-web --pod pos -e STRIPE_SECRET_KEY -e STRIPE_WEBHOOK_SECRET -v blood-cache:/root/.cache -v "${pos}:/work" -v "$root/crawler/captures:/captures:ro" -v "$root/crawler/output/real:/import:ro" blood:0.0.23 sh -c "blood pkg fetch && blood run pos.web.main" | Out-Null; Assert-Ok

Write-Host 'Compilando el punto de venta...'
foreach ($attempt in 1..90) {
    try {
        Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8082/ -TimeoutSec 3 | Out-Null
        Write-Host 'Listo: http://127.0.0.1:8082'
        exit 0
    } catch { Start-Sleep -Seconds 2 }
}
podman logs pos-web
throw 'El punto de venta no respondio.'
