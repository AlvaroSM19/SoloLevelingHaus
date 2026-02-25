$f = "C:\Users\papua\robloxdle\sololevelinghaus\src\lib\seo.ts"
$c = [System.IO.File]::ReadAllText($f)

# Higher-Lower: bounty → power rating
$c = $c -replace 'Bounty Guessing Game', 'Power Rating Guessing Game'
$c = $c -replace 'pirate bounty', 'power rating'
$c = $c -replace 'Solo Leveling bounties from Luffy to Kaido', 'Solo Leveling power levels from Jinwoo to the Monarchs'
$c = $c -replace 'bounty game', 'power game'
$c = $c -replace 'bounty quiz', 'power quiz'
$c = $c -replace 'higher lower bounty', 'higher lower power'
$c = $c -replace 'Solo Leveling bounties game', 'Solo Leveling power game'
$c = $c -replace 'bounty guessing game', 'power guessing game'
$c = $c -replace 'Guess the Bounty', 'Guess the Power Rating'
$c = $c -replace 'next pirate bounty is higher or lower', 'next hunter power rating is higher or lower'

# Crew Quiz → Guild Quiz
$c = $c -replace 'Crew Quiz', 'Guild Quiz'
$c = $c -replace 'crew quiz', 'guild quiz'
$c = $c -replace 'Straw Hats, Heart Pirates, or other crews', 'Ahjin Guild, Hunters Guild, or other organizations'
$c = $c -replace 'straw hat quiz', 'hunter guild quiz'
$c = $c -replace 'name the crew', 'name the guild'
$c = $c -replace 'Solo Leveling members quiz', 'Solo Leveling guild quiz'
$c = $c -replace 'pirate crew quiz', 'hunter guild quiz'
$c = $c -replace 'Solo Leveling crew members', 'Solo Leveling guild members'
$c = $c -replace 'How Many Can You Name', 'How Many Can You Name'
$c = $c -replace 'Name every crew member', 'Name every guild member'
$c = $c -replace 'Straw Hats, Heart Pirates, and more', 'Ahjin Guild, Shadow Army, and more'

# Connections: crew → guild
$c = $c -replace 'theme, origin, crew, or traits', 'theme, affiliation, guild, or traits'

# OnePiecedle → SoloLevelingdle
$c = $c -replace 'OnePiecedle', 'SoloLevelingdle'
$c = $c -replace 'onepiecedle', 'sololevelingdle'
$c = $c -replace 'onepiece dle', 'solo leveling dle'
$c = $c -replace 'devil fruit, haki, and bounty', 'class, abilities, and power'
$c = $c -replace 'crew, origin, devil fruit, haki, and bounty', 'guild, affiliation, class, abilities, and power'
$c = $c -replace 'devil fruit guessing game', 'hunter class guessing game'
$c = $c -replace 'Use crew, devil fruit, haki, and bounty hints', 'Use guild, class, abilities, and power hints'

# Memory Cards: haki → abilities
$c = $c -replace 'crew, origin, haki type, or identity', 'guild, affiliation, abilities, or identity'

# Tic Tac Toe: origin, crew, haki, devil fruit, bounty → affiliation, guild, abilities, class, power
$c = $c -replace 'Origin, crew, haki, devil fruit, and bounty challenges', 'Affiliation, guild, abilities, class, and power challenges'

# Pixel Pirate → Pixel Hunter
$c = $c -replace 'Pixel Pirate', 'Pixel Hunter'
$c = $c -replace 'pixel pirate game', 'pixel hunter game'

[System.IO.File]::WriteAllText($f, $c)
Write-Host "Updated seo.ts"

# Fix character.ts types
$f2 = "C:\Users\papua\robloxdle\sololevelinghaus\src\types\character.ts"
$c2 = [System.IO.File]::ReadAllText($f2)
$c2 = $c2 -replace "name: 'Haki Users'", "name: 'Ability Users'"
$c2 = $c2 -replace "description: 'Can use Haki'", "description: 'Has special abilities'"
$c2 = $c2 -replace "name: 'Devil Fruit Users'", "name: 'Class Holders'"
$c2 = $c2 -replace "description: 'Has eaten a Devil Fruit'", "description: 'Has a special class or title'"
[System.IO.File]::WriteAllText($f2, $c2)
Write-Host "Updated character.ts"
