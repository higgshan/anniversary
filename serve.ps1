param([int]$Port = 5200)

$root = $PSScriptRoot
Set-Location $root

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
$listener.Start()

$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
  $_.InterfaceAlias -like '*Wi-Fi*' -or
  $_.InterfaceAlias -like '*WLAN*' -or
  $_.InterfaceAlias -like '*Ethernet*' -or
  $_.InterfaceAlias -like '*Wired*'
} | Select-Object -First 1).IPAddress

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  Anniversary Map - Local Preview" -ForegroundColor Magenta
Write-Host "  http://127.0.0.1:${Port}" -ForegroundColor Yellow
if ($ip) {
  Write-Host "  Mobile: http://${ip}:${Port}" -ForegroundColor Yellow
}
Write-Host "  Press Ctrl+C to stop" -ForegroundColor DarkGray
Write-Host "=========================================" -ForegroundColor Cyan

$mimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.gif'  = 'image/gif'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
  '.mp3'  = 'audio/mpeg'
  '.mp4'  = 'video/mp4'
  '.webm' = 'video/webm'
}

while ($listener.IsListening) {
  try {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    $path = $request.Url.AbsolutePath
    if ($path -eq '/') { $path = '/index.html' }

    $filePath = Join-Path $root ($path.TrimStart('/') -replace '/', '\')

    if (Test-Path $filePath -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
      $mime = $mimeTypes[$ext]
      if (-not $mime) { $mime = 'application/octet-stream' }

      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      $response.ContentType = $mime
      $response.ContentLength64 = $bytes.Length
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $response.StatusCode = 404
      $msg = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
      $response.ContentLength64 = $msg.Length
      $response.OutputStream.Write($msg, 0, $msg.Length)
    }

    $response.OutputStream.Close()
  } catch [System.Net.HttpListenerException] {
    break
  } catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
  }
}

$listener.Stop()
