# Stage check: plays stages\sNNN.js headless in the real game and checks it. Run it before every stage PR.
#   powershell -ExecutionPolicy Bypass -File tools\stagecheck.ps1 -Stage 12
# exit 0 = no ERROR (warnings are printed; explain them in the PR), 1 = ERROR, 2 = the run failed
param([Parameter(Mandatory = $true)][int]$Stage, [int]$Port = 0)
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
# each agent gets its own port so parallel runs never collide (see AGENTS.md)
if ($Port -eq 0) { $Port = 8900 + ($Stage % 100) }
$name = 'stagecheck_{0:D3}.json' -f $Stage
$res = Join-Path $root ".tmp\$name"
Remove-Item $res -ErrorAction SilentlyContinue
$ps = (Get-Process -Id $PID).Path
& $ps -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'capture.ps1') -Port $Port -Query "stagecheck=$Stage" -OutDir '.tmp' -TimeoutSec 120 | Where-Object { $_ -notmatch '^(NEKO BEAT! server|Headless run started|Run finished)' }
if (-not (Test-Path $res)) { Write-Host "STAGECHECK FAILED: no result for stage $Stage"; exit 2 }
$r = Get-Content $res -Raw -Encoding UTF8 | ConvertFrom-Json
Write-Host ("stage {0:D3}" -f $Stage)
foreach ($l in $r.info) { Write-Host "  $l" }
foreach ($l in $r.warnings) { Write-Host "  warn:  $l" }
foreach ($l in $r.errors) { Write-Host "  ERROR: $l" }
if ($r.ok) { Write-Host "STAGECHECK OK ($($r.warnings.Count) warnings)"; exit 0 }
Write-Host "STAGECHECK NG ($($r.errors.Count) errors)"; exit 1
