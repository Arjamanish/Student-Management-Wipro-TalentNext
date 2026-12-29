param(
    [switch]$Demo,
    [int]$GatewayPort = 8080,
    [string]$DbPassword = $env:DB_PASSWORD,
    [string]$JwtSecret = $(if ($env:JWT_SECRET) { $env:JWT_SECRET } else { "dev-local-ecommerce-jwt-secret-key-min-32-bytes" })
)

if (-not $Demo -and -not $DbPassword) {
    Write-Error "Set DB_PASSWORD, pass -DbPassword, or pass -Demo for embedded H2 demo mode."
    exit 1
}

$env:JWT_SECRET = $JwtSecret
$env:EUREKA_ENABLED = "true"
$env:GATEWAY_PORT = "$GatewayPort"
$env:REACT_APP_API_URL = "http://localhost:$GatewayPort"

if ($Demo) {
    $env:SPRING_PROFILES_ACTIVE = "demo"
} else {
    $env:DB_PASSWORD = $DbPassword
}

$root = Split-Path -Parent $PSScriptRoot
$services = @(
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

foreach ($svc in $services) {
    $pom = Join-Path $root "Backend\$svc\pom.xml"
    Write-Host "Starting $svc..."
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c mvn -f `"$pom`" spring-boot:run" -WindowStyle Minimized
}

Write-Host "Starting React frontend on http://localhost:3000 (API Gateway: $env:REACT_APP_API_URL)..."
Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm --prefix `"$root\frontend`" start" -WindowStyle Minimized
