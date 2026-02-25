$f = "C:\Users\papua\robloxdle\sololevelinghaus\src\components\ConnectionsGame.tsx"
$c = [System.IO.File]::ReadAllText($f)

# Replace the classification function body
$old1 = "if (!df) return null; const lower = df.toLowerCase(); const logiaKeywords = ['sand-sand','flame-flame','mera mera','magma-magma','magu magu','ice-ice','hie hie','smoke-smoke','moku moku','mori mori','woods-woods','glint-glint','pika pika','snow-snow','yuki yuki','goro goro','gas-gas','gasu gasu','yami yami','dark-dark','numa numa','swamp','beta beta']; if (logiaKeywords.some(k=>lower.includes(k))) return 'Logia'; if (/(model phoenix|model seiryu|model: daibutsu|model okuchi|mythical|hito hito no mi model nika)/i.test(lower)) return 'Mythical Zoan'; if (/model|human-human|hito hito|ryu ryu|ushi ushi|tori tori|uma uma|inu inu|neko neko|mushi mushi|zou zou|hebi hebi|kame kame|smile|ancient zoan/i.test(lower)) return 'Zoan'; return 'Paramecia'; }"
$new1 = "if (!df) return null; const lower = df.toLowerCase(); if (lower.includes('monarch')) return 'Monarch'; if (lower.includes('s-rank') || lower.includes('national level')) return 'S-Rank'; if (lower.includes('shadow') || lower.includes('marshal')) return 'Shadow'; if (lower.includes('rank') || lower.includes('hunter')) return 'Hunter'; return 'Hunter'; }"
$c = $c.Replace($old1, $new1)

# Replace Haki type groupings
$c = $c.Replace("['Observation','Armament','Conqueror']", "['Shadow Extraction','Sword Mastery','Fire Magic']")

# Replace Haki users label - use regex
$c = $c -replace 'Haki users', 'ability users'

# Replace bounty label text using regex for special chars
$c = $c -replace 'Bounty \xe2\x89\xa5', 'Power >='
$c = $c -replace 'Bounty ≥', 'Power ≥'
$c = $c -replace 'Bounty <', 'Power <'

# Replace comments
$c = $c.Replace("// Crews (excluyendo Unknown)", "// Guilds (excluding Unknown)")
$c = $c.Replace("// Solo bounties altos", "// High power ratings")
$c = $c.Replace("// Bounty bajo", "// Low power rating")
$c = $c.Replace("// Bounty thresholds", "// Power thresholds")
$c = $c.Replace("// Haki types", "// Ability types")
$c = $c.Replace("// Devil Fruit types", "// Rank/Class types")

[System.IO.File]::WriteAllText($f, $c)
Write-Host "Updated ConnectionsGame.tsx step 2"
