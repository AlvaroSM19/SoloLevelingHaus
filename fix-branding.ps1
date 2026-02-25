$files = Get-ChildItem -Path "C:\Users\papua\robloxdle\sololevelinghaus\src" -Recurse -Include "*.tsx","*.ts"
foreach ($f in $files) {
    $content = [System.IO.File]::ReadAllText($f.FullName)
    $changed = $false
    
    # Replace ONEPIECEHAUS branding
    if ($content -match 'ONEPIECEHAUS') {
        $content = $content -replace 'ONEPIECEHAUS', 'SOLOLEVELINGHAUS'
        $changed = $true
    }
    if ($content -match 'OnePieceHaus') {
        $content = $content -replace 'OnePieceHaus', 'SoloLevelingHaus'
        $changed = $true
    }
    if ($content -match 'onepiecehaus') {
        $content = $content -replace 'onepiecehaus\.com', 'sololevelinghaus.com'
        $content = $content -replace 'onepiecehaus', 'sololevelinghaus'
        $changed = $true
    }
    
    # Replace remaining yellow with green in gradients
    if ($content -match 'via-yellow') {
        $content = $content -replace 'via-yellow-200', 'via-green-300'
        $content = $content -replace 'via-yellow-500', 'via-green-500'
        $content = $content -replace 'via-yellow-300', 'via-green-300'
        $changed = $true
    }
    if ($content -match 'from-yellow') {
        $content = $content -replace 'from-yellow', 'from-green'
        $changed = $true
    }
    if ($content -match 'to-yellow') {
        $content = $content -replace 'to-yellow', 'to-green'
        $changed = $true
    }
    
    # Replace pirate/crew references in component text
    if ($content -match 'One Piece') {
        $content = $content -replace 'One Piece', 'Solo Leveling'
        $changed = $true
    }
    
    # Replace background hex colors typical of blue theme
    if ($content -match '#0b1f29') {
        $content = $content -replace '#0b1f29', '#050d08'
        $changed = $true
    }
    if ($content -match '#042836') {
        $content = $content -replace '#042836', '#071a0c'
        $changed = $true
    }
    if ($content -match '#0d1117') {
        $content = $content -replace '#0d1117', '#050d08'
        $changed = $true
    }
    if ($content -match '#1a1f2e') {
        $content = $content -replace '#1a1f2e', '#0a1f10'
        $changed = $true
    }
    
    if ($changed) {
        [System.IO.File]::WriteAllText($f.FullName, $content)
        Write-Host "Updated: $($f.Name)"
    }
}
Write-Host "Done!"
