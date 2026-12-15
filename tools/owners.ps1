# Who owns which stage number. The single source for tools\check_scope.ps1, tools\next_stage.ps1 and AGENTS.md.
# Stage numbers come in blocks of 10 that rotate between the three AIs:
#   s001-s010 claude, s011-s020 antigravity, s021-s030 codex, s031-s040 claude, s041-s050 antigravity, ...
# s001 is the engine's own stage (golden test); never edit it in a stage PR.
$script:Agents = @('claude', 'antigravity', 'codex')
function Get-StageOwner([int]$n) { $script:Agents[[math]::Floor(($n - 1) / 10) % 3] }
function Get-AgentBlocks([string]$agent, [int]$upTo = 300) {
  $i = [array]::IndexOf($script:Agents, $agent); if ($i -lt 0) { return @() }
  $out = @(); for ($b = $i; $b * 10 -lt $upTo; $b += 3) { $out += , @(($b * 10 + 1), ($b * 10 + 10)) }; $out
}
