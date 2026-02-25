$localesDir = "c:\Users\papua\robloxdle\sololevelinghaus\public\locales"

# Get all non-English locale dirs
$localeDirs = Get-ChildItem -Path $localesDir -Directory | Where-Object { $_.Name -ne "en" }

foreach ($dir in $localeDirs) {
    $file = Join-Path $dir.FullName "translation.json"
    if (Test-Path $file) {
        $content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

        # Key renames (JSON keys that changed)
        $content = $content.Replace('"onepiecedle"', '"SoloLevelingdle"')
        $content = $content.Replace('"onePiecedle"', '"SoloLevelingdle"')

        # Brand replacements
        $content = $content.Replace('ONEPIECEHAUS', 'SOLOLEVELINGHAUS')
        $content = $content.Replace('OnePieceHaus', 'SoloLevelingHaus')
        $content = $content.Replace('onepiecehaus', 'sololevelinghaus')

        # Anime name
        $content = $content.Replace('One Piece', 'Solo Leveling')
        $content = $content.Replace('ONE PIECE', 'SOLO LEVELING')
        $content = $content.Replace('ONEPIECEDLE', 'SOLOLEVELINGDLE')
        $content = $content.Replace('OnePiecedle', 'SoloLevelingdle')

        # Creator/Studio
        $content = $content.Replace('Toei Animation', 'A-1 Pictures')
        $content = $content.Replace('Shueisha', 'D&C Media')
        $content = $content.Replace('Eiichiro Oda', 'Chugong')

        # Game names
        $content = $content.Replace('CREW QUIZ', 'GUILD QUIZ')
        $content = $content.Replace('Crew Quiz', 'Guild Quiz')
        $content = $content.Replace('crew quiz', 'guild quiz')
        $content = $content.Replace('PIXEL PIRATE', 'PIXEL HUNTER')
        $content = $content.Replace('Pixel Pirate', 'Pixel Hunter')
        $content = $content.Replace('pixel pirate', 'pixel hunter')

        # Pirate -> Hunter
        $content = $content.Replace("pirate's bounty", "hunter's power rating")
        $content = $content.Replace("pirate world", "hunter world")
        $content = $content.Replace("pirate streak", "hunter streak")
        $content = $content.Replace("Pirate King", "Shadow Monarch")
        $content = $content.Replace("PIRATE KING", "SHADOW MONARCH")
        $content = $content.Replace("pirates showed", "hunters showed")

        # OP-specific terms in values
        $content = $content.Replace('Devil Fruit', 'Class')
        $content = $content.Replace('devil fruit', 'class')
        $content = $content.Replace('DEVIL FRUIT', 'CLASS')
        $content = $content.Replace('Haki users', 'Ability users')
        $content = $content.Replace('Haki User', 'Ability User')
        $content = $content.Replace('Straw Hat Pirates', 'Ahjin Guild Members')
        $content = $content.Replace('Marine Officers', 'Korean Hunters Association')
        $content = $content.Replace('East Blue Natives', 'South Korean Hunters')
        $content = $content.Replace('Grand Line Natives', 'International Hunters')
        $content = $content.Replace("Conqueror's Haki", "Ruler's Authority")
        $content = $content.Replace('No pirates found', 'No hunters found')
        $content = $content.Replace('No bounty', 'No rating')
        $content = $content.Replace('No Fruit', 'No Class')

        # Ranks (Higher/Lower) - value replacements
        $content = $content.Replace('Marine Recruit', 'E-Rank Porter')
        $content = $content.Replace('Bottom Barrel Pirate', 'D-Rank Hunter')
        $content = $content.Replace('Rookie Bounty Hunter', 'C-Rank Hunter')
        $content = $content.Replace('Regular Crewman', 'B-Rank Hunter')
        $content = $content.Replace('Marine Officer', 'A-Rank Hunter')
        $content = $content.Replace('50 Million Pirate', 'Guild Member')
        $content = $content.Replace('Minor Crew Captain', 'Guild Master')
        $content = $content.Replace('Division Commander', 'S-Rank Hunter')
        $content = $content.Replace('Supernova', 'National Level Hunter')
        $content = $content.Replace('Revolutionary Army Officer', 'Ruler Vessel')
        $content = $content.Replace('Shichibukai', 'Shadow Commander')
        $content = $content.Replace('Vice Admiral', 'Monarch General')
        $content = $content.Replace('Emperor Commander', 'Monarch')
        $content = $content.Replace('"Admiral"', '"Ruler of Light"')
        $content = $content.Replace('"Yonko"', '"Shadow Monarch"')

        # TapOne ranks
        $content = $content.Replace('#1 PIRATE KING', '#1 SHADOW MONARCH')
        $content = $content.Replace('#2 YONKO', '#2 RULER OF LIGHT')
        $content = $content.Replace('#3 ADMIRAL', '#3 MONARCH')
        $content = $content.Replace('#4 FIRST COMMANDER', '#4 NATIONAL LEVEL')
        $content = $content.Replace('#5 WARLORD', '#5 S-RANK HUNTER')
        $content = $content.Replace('#6 SUPERNOVA', '#6 GUILD MASTER')
        $content = $content.Replace('#7 VICE ADMIRAL', '#7 A-RANK HUNTER')
        $content = $content.Replace('#8 DIVISION COMMANDER', '#8 SHADOW MARSHAL')
        $content = $content.Replace('#9 CAPTAIN', '#9 B-RANK HUNTER')
        $content = $content.Replace('#10 OFFICER', '#10 SHADOW KNIGHT')
        $content = $content.Replace('#11 NAVIGATOR', '#11 C-RANK HUNTER')
        $content = $content.Replace('#12 HELMSMAN', '#12 D-RANK HUNTER')
        $content = $content.Replace('#13 SNIPER', '#13 E-RANK HUNTER')
        $content = $content.Replace('#14 COOK', '#14 GUILD MEMBER')
        $content = $content.Replace('#15 DOCTOR', '#15 PORTER')
        $content = $content.Replace('#16 SHIPWRIGHT', '#16 TRAINEE')
        $content = $content.Replace('#17 MUSICIAN', '#17 CIVILIAN')
        $content = $content.Replace('#18 CABIN BOY', '#18 BYSTANDER')
        $content = $content.Replace('#19 STOWAWAY', '#19 OBSERVER')
        $content = $content.Replace('#20 ERRAND BOY', '#20 NEWCOMER')

        # Emojis
        $content = $content.Replace([char]0x2603 + [string]"", "")  # placeholder - won't match but safe

        # Category labels
        $content = $content.Replace('Mythical Zoan', 'Monarch')
        $content = $content.Replace('Logia', 'Ruler')
        $content = $content.Replace('Zoan', 'Shadow')
        $content = $content.Replace('Paramecia', 'Hunter')

        # Misc display text
        $content = $content.Replace('Bounty (High to Low)', 'Power (High to Low)')
        $content = $content.Replace('"Crew"', '"Guild"')
        $content = $content.Replace('"Crew:"', '"Guild:"')
        $content = $content.Replace('"crews"', '"guilds"')
        $content = $content.Replace('"Haki"', '"Abilities"')
        $content = $content.Replace('"Haki:"', '"Abilities:"')
        $content = $content.Replace('"Bounty"', '"Power"')
        $content = $content.Replace('"Bounty:"', '"Power:"')
        $content = $content.Replace('"BOUNTY"', '"POWER"')
        $content = $content.Replace('"Fruit"', '"Class"')
        $content = $content.Replace('"Fruit:"', '"Class:"')
        $content = $content.Replace('"CREWS"', '"GUILDS"')
        $content = $content.Replace('"HAKI"', '"ABILITIES"')
        $content = $content.Replace('"FRUITS"', '"CLASSES"')
        $content = $content.Replace('"BOUNTIES"', '"POWER RATINGS"')
        $content = $content.Replace('All Crews', 'All Guilds')
        $content = $content.Replace('Guilds', 'Guilds')
        $content = $content.Replace('Power Ratings', 'Power Ratings')
        $content = $content.Replace('noPiratesFound', 'noHuntersFound')
        $content = $content.Replace('noPiratesDescription', 'noHuntersDescription')

        # Tapone categories
        $content = $content.Replace('"Sensei"', '"Mentor"')
        $content = $content.Replace('"Ship"', '"Gate"')
        $content = $content.Replace('"Creature"', '"Dungeon Boss"')
        $content = $content.Replace('DEAD OR ALIVE', 'ARISE')
        $content = $content.Replace('"BERRIES"', '"RATING"')

        # Sailing -> Hunting
        $content = $content.Replace('Daily Sailing Chart', 'Daily Hunting Chart')

        # Crew quiz specifics
        $content = $content.Replace('Type crew members', 'Type guild members')
        $content = $content.Replace('crew members', 'guild members')
        $content = $content.Replace('The Four Emperors (Yonko)', 'The Monarchs')
        $content = $content.Replace('Marine Admirals', 'National Level Hunters')
        $content = $content.Replace('The 11 Supernovas', 'Shadow Army Elite')
        $content = $content.Replace('Government-sanctioned warlord', 'Commander of shadows')

        # bounty -> power in specific contexts
        $content = $content.Replace('Current Bounty', 'Current Power')
        $content = $content.Replace('Next Bounty', 'Next Power')
        $content = $content.Replace('High Bounty Characters', 'High Power Characters')
        $content = $content.Replace('big bounty achieved', 'major achievement')
        $content = $content.Replace('Hunting small bounties', 'Clearing low-rank gates')

        # Emoji replacements
        $content = $content.Replace('Fruit User', 'Class User')

        [System.IO.File]::WriteAllText($file, $content, [System.Text.Encoding]::UTF8)
        Write-Host "Updated: $($dir.Name)"
    }
}
Write-Host "Done! All locale files updated."
