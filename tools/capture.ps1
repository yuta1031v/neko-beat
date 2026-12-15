# NEKO BEAT! - local server, plus headless runs for the promo export and the tests
#   Serve only (play / preview):  powershell -ExecutionPolicy Bypass -File tools\capture.ps1 [-Port 8765]
#   Export promo frames:          powershell -ExecutionPolicy Bypass -File tools\capture.ps1 -Render all   (all | video | shots | cover)
#   Tests use -Query (golden=1 / stagecheck=N) and -OutDir; see tools\golden.ps1 and tools\stagecheck.ps1.
# GET /stages/list.js is generated from the stages folder (it is never committed, so adding a stage edits no shared file).
param([int]$Port = 8765, [string]$Render = '', [string]$Page = 'index.html', [string]$Query = '', [string]$OutDir = 'promo', [int]$TimeoutSec = 0)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
. (Join-Path $PSScriptRoot 'stagelist.ps1')
$out = Join-Path $root $OutDir
New-Item -ItemType Directory -Force $out | Out-Null

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "NEKO BEAT! server: http://localhost:$Port/  (root: $root)"

$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css'; '.png'='image/png'; '.gif'='image/gif'; '.mp4'='video/mp4'; '.wav'='audio/wav'; '.json'='application/json'; '.md'='text/plain; charset=utf-8' }
$userData = $null
if ($Render -or $Query) {
  $cands = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium')
  $browser = $cands | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
  if (-not $browser) { throw 'Edge/Chrome not found' }
  $userData = Join-Path ([System.IO.Path]::GetTempPath()) ("nekobeat_cap_" + [guid]::NewGuid().ToString('N'))
  $q = if ($Query) { $Query } else { "render=$Render" }
  $url = "http://localhost:$Port/$($Page)?$q"
  $args2 = @('--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', "--user-data-dir=$userData", '--window-size=1280,720')
  if ($env:CI) { $args2 += '--no-sandbox' }
  if ($env:CI) { Start-Process -FilePath $browser -ArgumentList ($args2 + $url) -RedirectStandardError (Join-Path ([System.IO.Path]::GetTempPath()) "nekobeat_browser.log") | Out-Null }  # Chrome on Linux CI logs dbus noise
  else { Start-Process -FilePath $browser -ArgumentList ($args2 + $url) | Out-Null }
  Write-Host "Headless run started: $url"
}

$deadline = if ($TimeoutSec -gt 0) { (Get-Date).AddSeconds($TimeoutSec) } else { [datetime]::MaxValue }
$script:timedOut = $false
try {
  while ($listener.IsListening) {
    $task = $listener.GetContextAsync()
    while (-not $task.Wait(500)) { if ((Get-Date) -gt $deadline) { $script:timedOut = $true; break } }
    if ($script:timedOut) { Write-Host 'TIMEOUT: the page did not finish'; break }
    $ctx = $task.Result; $req = $ctx.Request; $res = $ctx.Response
    $path = $req.Url.AbsolutePath
    try {
      if ($path -eq '/save' -and $req.HttpMethod -eq 'POST') {
        $f = $req.QueryString['f']
        if (-not $f -or $f -notmatch '^[A-Za-z0-9_\-/]+\.(png|wav|json)$' -or $f -match '\.\.') { $res.StatusCode = 400 }
        else {
          $dest = Join-Path $out $f
          New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
          $fs = [System.IO.File]::Create($dest); $req.InputStream.CopyTo($fs); $fs.Close()
          $res.StatusCode = 200
        }
        $res.Close(); continue
      }
      if ($path -eq '/log') {
        $sr = [System.IO.StreamReader]::new($req.InputStream); Write-Host ('[page] ' + $sr.ReadToEnd()); $res.StatusCode = 200; $res.Close(); continue
      }
      if ($path -eq '/done') { $res.StatusCode = 200; $res.Close(); Write-Host 'Run finished.'; break }
      if ($path -eq '/stages/list.js') {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes((Get-StageListJs $root))
        $res.ContentType = $mime['.js']; $res.Headers.Add('Cache-Control', 'no-store'); $res.OutputStream.Write($bytes, 0, $bytes.Length); $res.Close(); continue
      }
      $rel = if ($path -eq '/') { $Page } else { [Uri]::UnescapeDataString($path.TrimStart('/')) }
      $file = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
      if ($file.StartsWith($root) -and (Test-Path $file -PathType Leaf)) {
        $bytes = [System.IO.File]::ReadAllBytes($file)
        $ext = [System.IO.Path]::GetExtension($file).ToLower()
        $res.ContentType = if ($mime[$ext]) { $mime[$ext] } else { 'application/octet-stream' }
        $res.Headers.Add('Cache-Control', 'no-store')
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      } else { $res.StatusCode = 404 }
      $res.Close()
    } catch { try { $res.StatusCode = 500; $res.Close() } catch {} ; Write-Host "error: $_" }
  }
} finally {
  $listener.Stop()
  if ($userData) {
    if (Get-Command Get-CimInstance -ErrorAction SilentlyContinue) { Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($userData) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue } }
    if (Get-Command pkill -ErrorAction SilentlyContinue) { & pkill -f $userData 2>$null }
    Start-Sleep -Milliseconds 500
    Remove-Item -Recurse -Force $userData -ErrorAction SilentlyContinue
  }
}
if ($script:timedOut) { exit 3 }
