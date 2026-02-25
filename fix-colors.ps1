$files = Get-ChildItem -Path "C:\Users\papua\robloxdle\sololevelinghaus\src" -Recurse -Include "*.tsx","*.ts"
foreach ($f in $files) {
    $content = [System.IO.File]::ReadAllText($f.FullName)
    if ($content -match 'amber') {
        $content = $content -replace 'text-amber-100', 'text-emerald-100'
        $content = $content -replace 'text-amber-50', 'text-emerald-50'
        $content = $content -replace 'text-amber-200', 'text-emerald-200'
        $content = $content -replace 'text-amber-300', 'text-emerald-300'
        $content = $content -replace 'text-amber-400', 'text-emerald-400'
        $content = $content -replace 'text-amber-500', 'text-emerald-500'
        $content = $content -replace 'hover:text-amber', 'hover:text-emerald'
        $content = $content -replace 'border-amber', 'border-emerald'
        $content = $content -replace 'bg-amber', 'bg-emerald'
        $content = $content -replace 'from-amber', 'from-emerald'
        $content = $content -replace 'to-amber', 'to-emerald'
        $content = $content -replace 'via-amber', 'via-emerald'
        $content = $content -replace 'ring-amber', 'ring-emerald'
        $content = $content -replace 'shadow-amber', 'shadow-emerald'
        [System.IO.File]::WriteAllText($f.FullName, $content)
        Write-Host "Updated: $($f.FullName)"
    }
}
Write-Host "Done!"
