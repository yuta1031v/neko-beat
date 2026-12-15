# Golden test: stage 1, the promo run, the cover loop, the menu and all sound must stay exactly the same
# after an engine change. Compares the page's hashes with tests\golden.json.
#   powershell -ExecutionPolicy Bypass -File tools\golden.ps1            exit 0 = same, 1 = differs, 2 = run failed
#   powershell -ExecutionPolicy Bypass -File tools\golden.ps1 -Update    write a new baseline (say why in the commit)
# Pixels depend on the browser and fonts, so the baseline is for Windows + Edge; CI does not run this.
param([int]$Port = 8819, [switch]$Update)
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$tmp = Join-Path $root '.tmp'
$res = Join-Path $tmp 'golden_out.json'
Remove-Item $res -ErrorAction SilentlyContinue
$ps = (Get-Process -Id $PID).Path
& $ps -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'capture.ps1') -Port $Port -Query 'golden=1' -OutDir '.tmp' -TimeoutSec 180
if (-not (Test-Path $res)) { Write-Host 'GOLDEN FAILED: no result (see [page] lines above)'; exit 2 }
$base = Join-Path $root 'tests\golden.json'
if ($Update) { Copy-Item $res $base -Force; Write-Host "baseline written: $base"; exit 0 }
if (-not (Test-Path $base)) { Write-Host 'no baseline: run with -Update first'; exit 2 }
$a = Get-Content $base -Raw | ConvertFrom-Json; $b = Get-Content $res -Raw | ConvertFrom-Json
$diff = @()
foreach ($grp in 'frames', 'sim', 'audio') {
  $names = @($a.$grp.PSObject.Properties.Name) + @($b.$grp.PSObject.Properties.Name) | Sort-Object -Unique
  foreach ($n in $names) {
    $x = $a.$grp.$n | ConvertTo-Json -Compress -Depth 5; $y = $b.$grp.$n | ConvertTo-Json -Compress -Depth 5
    if ($x -ne $y) { $diff += "  $grp.$n`n    was: $x`n    now: $y" }
  }
}
if ($diff.Count) { Write-Host "GOLDEN DIFF ($($diff.Count)):"; $diff | ForEach-Object { Write-Host $_ }; exit 1 }
Write-Host 'GOLDEN OK'; exit 0
