# Builds the itch.io HTML5 zip: the game and every stage, nothing else.
#   powershell -ExecutionPolicy Bypass -File tools\pack_itch.ps1      -> dist\neko-beat-itch.zip
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
. (Join-Path $PSScriptRoot 'stagelist.ps1')
$stage = Join-Path $root '.tmp\itch'
Remove-Item -Recurse -Force $stage -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force (Join-Path $stage 'js'), (Join-Path $stage 'stages') | Out-Null
Copy-Item (Join-Path $root 'index.html') $stage
Copy-Item (Join-Path $root 'js\*.js') (Join-Path $stage 'js')
Get-ChildItem (Join-Path $root 'stages') -Filter 's???.js' | Where-Object { $_.Name -match '^s\d{3}\.js$' } | Copy-Item -Destination (Join-Path $stage 'stages')
[System.IO.File]::WriteAllText((Join-Path $stage 'stages\list.js'), (Get-StageListJs $root), (New-Object System.Text.UTF8Encoding($false)))
$dist = Join-Path $root 'dist'; New-Item -ItemType Directory -Force $dist | Out-Null
$zip = Join-Path $dist 'neko-beat-itch.zip'
Remove-Item $zip -ErrorAction SilentlyContinue
# entries need forward slashes (Compress-Archive on Windows PowerShell writes backslashes, which itch.io cannot serve)
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$z = [System.IO.Compression.ZipFile]::Open($zip, "Create")
try { Get-ChildItem $stage -Recurse -File | ForEach-Object { $rel = $_.FullName.Substring($stage.Length + 1) -replace '\\', '/'; [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $_.FullName, $rel, "Optimal") } } finally { $z.Dispose() }
$n = (Get-ChildItem (Join-Path $stage 'stages') -Filter 's*.js').Count
Write-Host ("{0}  ({1:N0} KB, {2} stages)" -f $zip, ((Get-Item $zip).Length / 1KB), $n)
