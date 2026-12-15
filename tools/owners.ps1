# Stage numbers and owners. The single source for tools\check_scope.ps1, tools\next_stage.ps1 and AGENTS.md.
# The game has 10 stages. Stage 1 is the engine's own stage (golden test); 2-10 are free for any AI, first come first served.
# A number is claimed by pushing the branch stage/sNNN: GitHub accepts only one branch of that name, so two AIs can never
# claim the same number. The AI that claimed a stage writes its name on the file's first line (owner: codex) and only it
# changes that stage later.
$script:Agents = @('claude', 'antigravity', 'codex')
$script:MaxStage = 10
# the owner written in a stage file's header comment, e.g. "/* stages/s004.js - STAGE 4 ...  owner: codex"
function Get-OwnerFromText([string]$text) { if ($text -match 'owner:\s*([a-z]+)') { $Matches[1].ToLower() } else { $null } }
