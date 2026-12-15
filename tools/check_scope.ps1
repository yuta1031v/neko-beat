# Scope check: a branch may change only the files its agent owns, so parallel AIs never edit the same file.
#   powershell -ExecutionPolicy Bypass -File tools\check_scope.ps1                 (compares the current branch with origin/main)
#   pwsh tools/check_scope.ps1 -Base origin/main -Branch codex/s021                (what CI runs on every PR)
# Branch names: <agent>/sNNN for a stage (claude/s004, antigravity/s012, codex/s023), claude/<topic> for engine work.
# exit 0 = in scope, 1 = out of scope (the reasons are printed)
param([string]$Base = 'origin/main', [string]$Branch = '')
. (Join-Path $PSScriptRoot 'owners.ps1')
if (-not $Branch) { $Branch = (git rev-parse --abbrev-ref HEAD).Trim() }
$changes = @(git diff --name-status --no-renames "$Base...HEAD" | Where-Object { $_ })
if ($LASTEXITCODE -ne 0) { Write-Host "SCOPE: cannot diff against $Base (git fetch origin first)"; exit 1 }
$agent = ($Branch -split '/')[0].ToLower()
$isAgent = $script:Agents -contains $agent
$stageBranch = if ($Branch -match '^[a-z]+/s(\d{3})$') { [int]$Matches[1] } else { $null }
$bad = @()
foreach ($c in $changes) {
  $st, $f = $c -split "`t", 2
  $f = $f -replace '\\', '/'
  if ($f -match '^stages/s(\d{3})\.js$') {
    $n = [int]$Matches[1]; $own = Get-StageOwner $n
    if ($st -eq 'D' -and $isAgent) { $bad += "$f : published stage numbers are never deleted or reused" ; continue }
    if ($n -eq 1) { if ($isAgent -and ($agent -ne "claude" -or $null -ne $stageBranch)) { $bad += "$f : stage 1 is the golden-test stage; only Claude changes it, in an engine PR with a new baseline" }; continue }
    if ($isAgent -and $own -ne $agent) { $bad += "$f : stage $n belongs to $own (your blocks: $((Get-AgentBlocks $agent 100 | ForEach-Object { 's{0:D3}-s{1:D3}' -f $_[0], $_[1] }) -join ', ') ...)" }
    if ($null -ne $stageBranch -and $n -ne $stageBranch) { $bad += "$f : branch $Branch is for stage $stageBranch only (one stage = one branch = one PR)" }
    continue
  }
  if ($null -ne $stageBranch) { $bad += "$f : a stage branch changes only stages/s$('{0:D3}' -f $stageBranch).js" ; continue }
  if ($isAgent -and $agent -ne 'claude') { $bad += "$f : engine / shared file. Only Claude (engine owner) edits it: open a GitHub Issue with the request" }
}
Write-Host "branch $Branch ($(if ($isAgent) { $agent } else { 'not an AI branch: no limits' })), $($changes.Count) changed files"
if ($bad.Count) { Write-Host "SCOPE NG:"; $bad | ForEach-Object { Write-Host "  $_" }; exit 1 }
Write-Host 'SCOPE OK'; exit 0
