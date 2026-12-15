# Prints the next free stage number for an agent and the branch to claim it with.
#   powershell -ExecutionPolicy Bypass -File tools\next_stage.ps1 -Agent codex
# "Free" = no stages/sNNN.js on origin/main and no branch <anyone>/sNNN on origin (an open PR or work in progress).
# Claim it right away by pushing the branch (see AGENTS.md), so another instance of the same AI skips it.
param([Parameter(Mandatory = $true)][ValidateSet('claude', 'antigravity', 'codex')][string]$Agent)
. (Join-Path $PSScriptRoot 'owners.ps1')
git fetch --quiet origin 2>$null
$onMain = @(git ls-tree --name-only origin/main stages/ 2>$null | ForEach-Object { if ($_ -match 's(\d{3})\.js$') { [int]$Matches[1] } })
$claimed = @(git ls-remote --heads origin 2>$null | ForEach-Object { if ($_ -match 'refs/heads/[^/]+/s(\d{3})$') { [int]$Matches[1] } })
foreach ($blk in Get-AgentBlocks $Agent 1000) {
  for ($n = $blk[0]; $n -le $blk[1]; $n++) {
    if ($n -eq 1 -or $onMain -contains $n -or $claimed -contains $n) { continue }
    $p = '{0:D3}' -f $n
    Write-Host "next stage for ${Agent}: $n"
    Write-Host "  git switch -c $Agent/s$p origin/main"
    Write-Host "  copy stages/_template.js to stages/s$p.js, replace s999 with s$p and id 999 with $n"
    Write-Host "  git add stages/s$p.js; git commit -m 'Claim stage $n'; git push -u origin $Agent/s$p   (claims the number)"
    exit 0
  }
}
Write-Host "no free number for $Agent below 1000"; exit 1
