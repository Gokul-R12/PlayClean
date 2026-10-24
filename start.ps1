# PlayClean Platform Launcher
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "      Starting PlayClean Anti-Doping Platform           " -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""
$localIp = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notlike '*Loopback*' -and $_.IPAddress -notlike '169.254*' -and $_.IPAddress -notlike '127*' } | Select-Object -First 1).IPAddress
if (-not $localIp) { $localIp = "172.16.121.43" }

Write-Host "💻 PC Local:       http://localhost:5173" -ForegroundColor Green
Write-Host "📱 Phone Mobile:   http://${localIp}:5173 (Connect phone to same Wi-Fi)" -ForegroundColor Cyan
Write-Host "⚙️ Backend API:    http://localhost:5000" -ForegroundColor Gray
Write-Host "🤖 AI RAG Engine:  http://localhost:8000" -ForegroundColor Gray
Write-Host ""

npm run dev
