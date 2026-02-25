$files = Get-ChildItem -Recurse -Include "*.tsx","*.ts" -Path "C:\Users\papua\robloxdle\sololevelinghaus\src"
foreach ($f in $files) {
    $c = [System.IO.File]::ReadAllText($f.FullName)
    $changed = $false
    
    # Replace straw-hat-flag.svg with sl-gate-bg.svg
    if ($c.Contains("straw-hat-flag")) {
        $c = $c -replace "straw-hat-flag\.svg", "sl-gate-bg.svg"
        $c = $c -replace "Straw Hat flag", "Gate portal"
        $c = $c -replace "Straw Hat Pirates Flag", "Solo Leveling Gate"
        $changed = $true
    }
    
    # Replace grid page comment
    if ($c.Contains("Build a solvable deck with 8 disjoint pairs: 2 per category (character, crew, origin, haki set)")) {
        $c = $c -replace "Build a solvable deck with 8 disjoint pairs: 2 per category \(character, crew, origin, haki set\)", "Build a solvable deck with 8 disjoint pairs: 2 per category (character, guild, origin, ability set)"
        $changed = $true
    }
    
    # Replace crew quiz about page - crew/origin text
    if ($c.Contains("(crew, origin or special group)")) {
        $c = $c -replace "\(crew, origin or special group\)", "(guild, origin or special group)"
        $changed = $true
    }
    
    if ($changed) {
        [System.IO.File]::WriteAllText($f.FullName, $c)
        Write-Host "Updated: $($f.Name)"
    }
}
Write-Host "Done"
