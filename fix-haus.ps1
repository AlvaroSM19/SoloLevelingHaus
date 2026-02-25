$f = "C:\Users\papua\robloxdle\sololevelinghaus\src\components\HausBar.tsx"
$c = [System.IO.File]::ReadAllText($f)
$c = $c -replace 'text-amber-700/50', 'text-emerald-700/50'
[System.IO.File]::WriteAllText($f, $c)
Write-Host "Fixed HausBar dots"
