param(
    [int]$GatewayPort = 8090
)

$env:SPRING_PROFILES_ACTIVE = "demo"
$env:GATEWAY_PORT = "$GatewayPort"
$env:JWT_SECRET = "dev-local-ecommerce-jwt-secret-key-min-32-bytes"

$root = Split-Path -Parent $PSScriptRoot
$logDir = Join-Path $root ".demo-logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

$svcs = @(
    "discovery-server",
    "auth-service",
    "product-service",
    "cart-service",
    "order-service",
    "payment-service",
    "inventory-service",
    "delivery-service",
    "notification-service",
    "api-gateway"
)

$procs = @()
foreach ($s in $svcs) {
    $jar = Join-Path $root "Backend\$s\target\$s-1.0.0.jar"
    $outLog = Join-Path $logDir "$s.out.log"
    $errLog = Join-Path $logDir "$s.err.log"
    $p = Start-Process -FilePath "java" -ArgumentList "-jar", "`"$jar`"" -RedirectStandardOutput $outLog -RedirectStandardError $errLog -WindowStyle Hidden -PassThru
    $procs += $p
    Write-Host "Started $s (PID $($p.Id))"
}

Write-Host "All 10 backend services launched. Logs in $logDir"
Wait-Process -Id ($procs.Id)
