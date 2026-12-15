# NEKO BEAT! Buzz Demo - one-shot promo builder
#   powershell -ExecutionPolicy Bypass -File tools\make_promo.ps1            (render frames + encode)
#   powershell -ExecutionPolicy Bypass -File tools\make_promo.ps1 -SkipRender (encode existing frames only)
param([switch]$SkipRender, [int]$Port = 8790, [string]$Render = 'all')
$ErrorActionPreference = 'Stop'
$root  = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$promo = Join-Path $root 'promo'
$frames = Join-Path $promo 'frames'

$ff = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ff) { $ff = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Recurse -Filter ffmpeg.exe -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName }
if (-not $ff) { throw 'ffmpeg not found (winget install Gyan.FFmpeg)' }

if (-not $SkipRender) { & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'capture.ps1') -Port $Port -Render $Render }

Push-Location $promo
try {
  # 15s SNS video: 1280x720, H.264 High, yuv420p, AAC
  & $ff -hide_banner -loglevel error -y -framerate 30 -i 'frames/v_%04d.png' -i 'frames/audio.wav' `
    -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -t 15 -movflags +faststart 'promo_15s_sns.mp4'

  # 630x500 seamless 4s cover GIF, must stay <= 3.0 MB
  $gif = 'cover_animated_630x500.gif'
  foreach ($cfg in @(@(20,192),@(20,128),@(15,128),@(15,96),@(12,96))) {
    $fps = $cfg[0]; $cols = $cfg[1]
    $step = 20 / $fps
    $vf = if ($fps -eq 20) { '' } else { "fps=$fps," }
    & $ff -hide_banner -loglevel error -y -framerate 20 -i 'frames/c_%04d.png' `
      -vf "${vf}split[a][b];[a]palettegen=max_colors=${cols}:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" -loop 0 $gif
    $mb = (Get-Item $gif).Length / 1MB
    Write-Host ("GIF {0}fps {1} colors -> {2:N2} MB" -f $fps, $cols, $mb)
    if ($mb -le 3.0) { break }
  }
} finally { Pop-Location }
Get-ChildItem $promo -File | Select-Object Name, @{n='MB';e={[math]::Round($_.Length/1MB,2)}}
