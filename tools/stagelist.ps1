# Builds stages/list.js: the stage numbers that exist, plus a short content hash per file (cache busting).
# Used by tools\capture.ps1 (served on the fly), tools\pack_itch.ps1 and the Pages build. Never committed.
function Get-StageListJs([string]$root) {
  $items = Get-ChildItem (Join-Path $root 'stages') -Filter 's???.js' -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match '^s(\d{3})\.js$' } | Sort-Object Name | ForEach-Object {
      $n = [int]$_.Name.Substring(1, 3)
      $h = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.Substring(0, 10).ToLower()
      '"{0}":"{1}"' -f $n, $h
    }
  "// generated - do not edit or commit`nwindow.NB_STAGES={" + ($items -join ',') + "};`n"
}
