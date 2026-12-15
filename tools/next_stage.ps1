# Claims the lowest free stage number (2-10) and leaves you on its branch with the template copied in.
#   powershell -ExecutionPolicy Bypass -File tools\next_stage.ps1 -Agent codex
# Free = no stages/sNNN.js on origin/main and no branch stage/sNNN on origin. The claim is the push of stage/sNNN:
# GitHub refuses a second branch of the same name, so if another AI got there first this tries the next number.
param([Parameter(Mandatory = $true)][ValidateSet('claude', 'antigravity', 'codex')][string]$Agent)
. (Join-Path $PSScriptRoot 'owners.ps1')
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $root
if (git status --porcelain) { Write-Host 'commit or stash your changes first'; exit 1 }
git fetch --quiet --prune origin
for ($n = 2; $n -le $script:MaxStage; $n++) {
  $p = '{0:D3}' -f $n
  if (git ls-tree --name-only origin/main "stages/s$p.js") { continue }
  if (git ls-remote --heads origin "stage/s$p") { continue }
  git switch --quiet -C "stage/s$p" origin/main 2>$null
  if ($LASTEXITCODE -ne 0) { Write-Host "stage $n is being made in another folder of this clone, trying the next number"; continue }
  $t = Get-Content (Join-Path $root 'stages\_template.js') -Raw -Encoding UTF8
  $t = $t.Replace('s999', "s$p").Replace('id: 999,', "id: $n,").Replace('owner: YOUR-NAME', "owner: $Agent").Replace('STAGE TEMPLATE', "STAGE $n").Replace('stages/_template.js - ', "stages/s$p.js - ")
  [System.IO.File]::WriteAllText((Join-Path $root "stages\s$p.js"), $t, (New-Object System.Text.UTF8Encoding($false)))
  git add "stages/s$p.js"; git commit --quiet -m "Claim stage $n ($Agent)"
  git push --quiet origin "stage/s${p}:refs/heads/stage/s$p" 2>$null
  if ($LASTEXITCODE -eq 0) {
    git branch --quiet --set-upstream-to "origin/stage/s$p"
    Write-Host "claimed stage $n for ${Agent}: branch stage/s$p, file stages/s$p.js (template copied, owner: $Agent)"
    Write-Host ("next: make the stage (docs/STAGE_GUIDE.md), run tools\stagecheck.ps1 -Stage {0}, commit, push, open a PR" -f $n)
    exit 0
  }
  Write-Host "stage $n was just claimed by someone else, trying the next number"
  git switch --quiet --detach origin/main; git branch --quiet -D "stage/s$p"
}
Write-Host "all $($script:MaxStage) stages are taken (on main or claimed)"; exit 1
