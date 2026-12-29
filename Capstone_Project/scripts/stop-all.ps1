Write-Host "Stopping local Spring Boot microservices and React dev server..."
Get-CimInstance Win32_Process | Where-Object {
    $_.CommandLine -match "spring-boot:run|react-scripts|com\.ecommerce\."
} | ForEach-Object {
    Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
}
Write-Host "All matching local processes stopped."
