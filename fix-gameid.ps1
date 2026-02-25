$files = Get-ChildItem -Recurse -Include "*.tsx","*.ts" -Path "C:\Users\papua\robloxdle\sololevelinghaus\src" -Exclude "globals.css"
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName)
    $changed = $false
    
    # Replace onepiecedle game ID (but NOT onepiece-card CSS classes)
    # Be careful to only replace 'onepiecedle' as a game identifier, not CSS class names
    if ($c.Contains("onepiecedle")) {
        $c = $c -replace "'onepiecedle'", "'sololevelingdle'"
        $c = $c -replace '"onepiecedle"', '"sololevelingdle"'
        $c = $c -replace 'OnePiecedle', 'SoloLevelingdle'
        $c = $c -replace 'onepiecedle', 'sololevelingdle'
        $c = $c -replace '/games/onepiecedle', '/games/sololevelingdle'
        $changed = $true
    }
    
    # Replace op-map-overlay CSS class reference in JSX
    if ($c.Contains("op-map-overlay")) {
        $c = $c -replace "op-map-overlay", "sl-map-overlay"
        $changed = $true
    }
    
    if ($changed) {
        [System.IO.File]::WriteAllText($f.FullName, $c)
        Write-Host "Updated: $($f.FullName)"
    }
}

# Also update globals.css for op-map-overlay
$css = "C:\Users\papua\robloxdle\sololevelinghaus\src\app\globals.css"
$c = [System.IO.File]::ReadAllText($css)
if ($c.Contains("op-map-overlay")) {
    $c = $c -replace "op-map-overlay", "sl-map-overlay"
    [System.IO.File]::WriteAllText($css, $c)
    Write-Host "Updated globals.css"
}

Write-Host "Done"
