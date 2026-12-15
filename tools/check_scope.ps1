# Scope check: a branch may change only what it is for, so parallel AIs never edit the same file.
#   powershell -ExecutionPolicy Bypass -File tools\check_scope.ps1                 (the current branch against origin/main)
#   pwsh tools/check_scope.ps1 -Base origin/main -Branch stage/s004                (what CI runs on every PR)
# Branches: stage/sNNN = one stage (made by tools\next_stage.ps1), claude/<topic> = engine work (Claude only).
# exit 0 = in scope, 1 = out of scope (the reasons are printed)
param([string]$Base = 'origin/main', [string]$Branch = '')
. (Join-Path $PSScriptRoot 'owners.ps1')
if (-not $Branch) { $Branch = (git rev-parse --abbrev-ref HEAD).Trim() }
$changes = @(git diff --name-status --no-renames "$Base...HEAD" | Where-Object { $_ })
if ($LASTEXITCODE -ne 0) { Write-Host "SCOPE: cannot diff against $Base (git fetch origin first)"; exit 1 }
$bad = @(); $kind = ''
if ($Branch -match '^stage/s(\d{3})$') {
  $n = [int]$Matches[1]; $p = '{0:D3}' -f $n; $f = "stages/s$p.js"; $kind = "stage $n"
  if ($n -lt 2 -or $n -gt $script:MaxStage) { $bad += "stage $n : stages are 2-$($script:MaxStage) (1 is the engine's golden-test stage)" }
  foreach ($c in $changes) {
    $st, $path = $c -split "`t", 2; $path = $path -replace '\\', '/'
    if ($path -ne $f) { $bad += "$path : a stage branch changes only $f"; continue }
    if ($st -eq 'D') { $bad += "$path : a stage is never deleted (its number stays used)"; continue }
    $now = Get-OwnerFromText ((git show "HEAD:$path" 2>$null) -join "`n")
    if ($script:Agents -notcontains $now) { $bad += "$path : the first line must say who made it: owner: claude / antigravity / codex" }
    if ($st -eq 'M') {
      $was = Get-OwnerFromText ((git show "${Base}:$path" 2>$null) -join "`n")
      if ($was -and $now -ne $was) { $bad += "$path : stage $n belongs to $was; only $was changes it (ask the user to hand it over)" }
    }
    $kind += " by $now"
  }
} else {
  $agent = ($Branch -split '/')[0].ToLower()
  if ($script:Agents -contains $agent) {
    $kind = "engine work by $agent"
    if ($agent -ne 'claude') { $bad += "branch $Branch : $agent changes stages only (branch stage/sNNN from tools\next_stage.ps1); engine requests go to a GitHub Issue" }
    foreach ($c in $changes) { $st, $path = $c -split "`t", 2; $path = $path -replace '\\', '/'
      if ($path -match '^stages/s(\d{3})\.js$' -and [int]$Matches[1] -ne 1) { $bad += "$path : stages 2-10 change only on their own stage/sNNN branch" } }
  } else { $kind = 'not an AI branch: no limits' }
}
Write-Host "branch $Branch ($kind), $($changes.Count) changed files"
if ($bad.Count) { Write-Host 'SCOPE NG:'; $bad | ForEach-Object { Write-Host "  $_" }; exit 1 }
Write-Host 'SCOPE OK'; exit 0
