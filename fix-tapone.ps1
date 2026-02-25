$tapOne = "C:\Users\papua\robloxdle\sololevelinghaus\src\components\TapOneGame.tsx"
$c = [System.IO.File]::ReadAllText($tapOne)

# 1. Replace categories data (lines 30-157 approx)
$oldCategories = @"
// Datos completos de categorías y elementos (ordenados de mejor a peor)
const categories: TapOneCategory[] = [
  {
    id: 'strength', label: 'Strength', elements: [
      { name: 'Kaido', image: '/images/tapone/strength/op-t1strenghtkaido.webp' },
      { name: 'Edward Newgate', image: '/images/tapone/strength/op-t1strenghtnewgate.webp' },
      { name: 'Roger', image: '/images/tapone/strength/op-t1strenghtroger.webp' },
      { name: 'Monkey D. Garp', image: '/images/tapone/strength/op-t1strenghtgarp.webp' },
      { name: 'Big Mom', image: '/images/tapone/strength/op-t1strenghtbigmom.webp' },
      { name: 'Jinbe', image: '/images/tapone/strength/op-t1strenghtjinbe.webp' },
      { name: 'Franky', image: '/images/tapone/strength/op-t1strenghtfranky.webp' },
      { name: 'Usopp', image: '/images/tapone/strength/op-t1strenghtussop.webp' },
      { name: 'Nami', image: '/images/tapone/strength/op-t1strenghtnami.webp' },
    ]
  },
"@

$newCategories = @"
// Solo Leveling categories and elements (ordered best to worst)
const categories: TapOneCategory[] = [
  {
    id: 'power', label: 'Power', elements: [
      { name: 'Sung Jinwoo', image: '/images/tapone/power/sl-t1jinwoo.webp' },
      { name: 'Thomas Andre', image: '/images/tapone/power/sl-t1thomas.webp' },
      { name: 'Go Gunhee', image: '/images/tapone/power/sl-t1gunhee.webp' },
      { name: 'Liu Zhigang', image: '/images/tapone/power/sl-t1liuzhigang.webp' },
      { name: 'Cha Hae-In', image: '/images/tapone/power/sl-t1haein.webp' },
      { name: 'Baek Yoonho', image: '/images/tapone/power/sl-t1baek.webp' },
      { name: 'Choi Jong-In', image: '/images/tapone/power/sl-t1jongin.webp' },
      { name: 'Yoo Jinho', image: '/images/tapone/power/sl-t1jinho.webp' },
      { name: 'Sung Jinah', image: '/images/tapone/power/sl-t1jinah.webp' },
    ]
  },
"@
$c = $c.Replace($oldCategories, $newCategories)

# Replace haki category
$oldHaki = @"
    id: 'haki', label: 'Haki', elements: [
      { name: 'Shanks', image: '/images/tapone/haki/op-t1hakishanks.webp' },
      { name: 'Gol D. Roger', image: '/images/tapone/haki/op-t1hakiroger.webp' },
      { name: 'Monkey D. Garp', image: '/images/tapone/haki/op-t1hakigarp.webp' },
      { name: 'Luffy', image: '/images/tapone/haki/op-t1hakiluffy.webp' },
      { name: 'Silvers Rayleigh', image: '/images/tapone/haki/op-t1hakirayleigh.webp' },
      { name: 'Charlotte Katakuri', image: '/images/tapone/haki/op-t1hakikatakuri.webp' },
      { name: 'Roronoa Zoro', image: '/images/tapone/haki/op-t1hakizoro.webp' },
      { name: 'Chopper', image: '/images/tapone/haki/op-t1hakicopper.webp' },
      { name: 'Bepo', image: '/images/tapone/haki/op-t1hakibepo.webp' },
    ]
"@
$newHaki = @"
    id: 'abilities', label: 'Abilities', elements: [
      { name: 'Shadow Extraction', image: '/images/tapone/abilities/sl-t1shadowextract.webp' },
      { name: 'Rulers Authority', image: '/images/tapone/abilities/sl-t1rulersauth.webp' },
      { name: 'Domain Expansion', image: '/images/tapone/abilities/sl-t1domain.webp' },
      { name: 'Sword Mastery', image: '/images/tapone/abilities/sl-t1swordmastery.webp' },
      { name: 'Fire Magic', image: '/images/tapone/abilities/sl-t1firemagic.webp' },
      { name: 'Mana Sensing', image: '/images/tapone/abilities/sl-t1manasensing.webp' },
      { name: 'Shield Mastery', image: '/images/tapone/abilities/sl-t1shieldmastery.webp' },
      { name: 'Healing Light', image: '/images/tapone/abilities/sl-t1healing.webp' },
      { name: 'Stealth', image: '/images/tapone/abilities/sl-t1stealth.webp' },
    ]
"@
$c = $c.Replace($oldHaki, $newHaki)

# Replace race category
$oldRace = @"
    id: 'race', label: 'Race', elements: [
      { name: 'Lunaria', image: '/images/tapone/race/op-t1lunarian.webp' },
      { name: 'Oni', image: '/images/tapone/race/op-t1oni.webp' },
      { name: 'Giant', image: '/images/tapone/race/op-t1giant.webp' },
      { name: 'Mink', image: '/images/tapone/race/op-t1mink.webp' },
      { name: 'Gyojin', image: '/images/tapone/race/op-t1gyogin.webp' },
      { name: 'Human', image: '/images/tapone/race/op-t1human.webp' },
      { name: 'Shandia', image: '/images/tapone/race/op-t1shandia.webp' },
      { name: 'Tontatta', image: '/images/tapone/race/op-t1tontatta.webp' },
      { name: 'Long Leg', image: '/images/tapone/race/op-t1longleg.webp' },
    ]
"@
$newRace = @"
    id: 'rank', label: 'Rank', elements: [
      { name: 'National Level', image: '/images/tapone/rank/sl-t1national.webp' },
      { name: 'S-Rank', image: '/images/tapone/rank/sl-t1srank.webp' },
      { name: 'A-Rank', image: '/images/tapone/rank/sl-t1arank.webp' },
      { name: 'B-Rank', image: '/images/tapone/rank/sl-t1brank.webp' },
      { name: 'C-Rank', image: '/images/tapone/rank/sl-t1crank.webp' },
      { name: 'D-Rank', image: '/images/tapone/rank/sl-t1drank.webp' },
      { name: 'E-Rank', image: '/images/tapone/rank/sl-t1erank.webp' },
      { name: 'Reawakened', image: '/images/tapone/rank/sl-t1reawakened.webp' },
      { name: 'Civilian', image: '/images/tapone/rank/sl-t1civilian.webp' },
    ]
"@
$c = $c.Replace($oldRace, $newRace)

# Replace sensei category
$oldSensei = @"
    id: 'sensei', label: 'Sensei', elements: [
      { name: 'Rayleigh', image: '/images/tapone/sensei/op-t1rayleigh.webp' },
      { name: 'Garp', image: '/images/tapone/sensei/op-t1garp.webp' },
      { name: 'Mihawk', image: '/images/tapone/sensei/op-t1mihawk.webp' },
      { name: 'Whitebeard', image: '/images/tapone/sensei/op-t1whitebeard.webp' },
      { name: 'Oden', image: '/images/tapone/sensei/op-t1oden.webp' },
      { name: 'Shanks', image: '/images/tapone/sensei/op-t1shanks.webp' },
      { name: 'Jinbe', image: '/images/tapone/sensei/op-t1jinbe.webp' },
      { name: 'Koby', image: '/images/tapone/sensei/op-t1koby.webp' },
      { name: 'Tiger', image: '/images/tapone/sensei/op-t1tiger.webp' },
    ]
"@
$newSensei = @"
    id: 'mentors', label: 'Mentors', elements: [
      { name: 'The System', image: '/images/tapone/mentors/sl-t1system.webp' },
      { name: 'Ashborn', image: '/images/tapone/mentors/sl-t1ashborn.webp' },
      { name: 'Go Gunhee', image: '/images/tapone/mentors/sl-t1gunhee.webp' },
      { name: 'Sung Ilhwan', image: '/images/tapone/mentors/sl-t1ilhwan.webp' },
      { name: 'Norma Selner', image: '/images/tapone/mentors/sl-t1selner.webp' },
      { name: 'Esil Radiru', image: '/images/tapone/mentors/sl-t1esil.webp' },
      { name: 'Kandiaru', image: '/images/tapone/mentors/sl-t1kandiaru.webp' },
      { name: 'Sangshik Yoo', image: '/images/tapone/mentors/sl-t1sangshik.webp' },
      { name: 'Doctor', image: '/images/tapone/mentors/sl-t1doctor.webp' },
    ]
"@
$c = $c.Replace($oldSensei, $newSensei)

# Replace logia category
$oldLogia = @"
    id: 'logia', label: 'Logia', elements: [
      { name: 'Blackbeard', image: '/images/tapone/logia/op-t1blackbeard.webp' },
      { name: 'Kizaru', image: '/images/tapone/logia/op-t1kizaru.webp' },
      { name: 'Akainu', image: '/images/tapone/logia/op-t1akainu.webp' },
      { name: 'Aokiji', image: '/images/tapone/logia/op-t1aokiji.webp' },
      { name: 'Enel', image: '/images/tapone/logia/op-t1enel.webp' },
      { name: 'Crocodile', image: '/images/tapone/logia/op-t1crocodile.webp' },
      { name: 'Smoker', image: '/images/tapone/logia/op-t1smoker.webp' },
      { name: 'Caesar Clown', image: '/images/tapone/logia/op-t1caesarclown.webp' },
    ]
"@
$newLogia = @"
    id: 'monarchs', label: 'Monarchs', elements: [
      { name: 'Antares', image: '/images/tapone/monarchs/sl-t1antares.webp' },
      { name: 'Ashborn', image: '/images/tapone/monarchs/sl-t1ashborn.webp' },
      { name: 'Baran', image: '/images/tapone/monarchs/sl-t1baran.webp' },
      { name: 'Legia', image: '/images/tapone/monarchs/sl-t1legia.webp' },
      { name: 'Querehsha', image: '/images/tapone/monarchs/sl-t1querehsha.webp' },
      { name: 'Tarnak', image: '/images/tapone/monarchs/sl-t1tarnak.webp' },
      { name: 'Yogumunt', image: '/images/tapone/monarchs/sl-t1yogumunt.webp' },
      { name: 'Rakan', image: '/images/tapone/monarchs/sl-t1rakan.webp' },
    ]
"@
$c = $c.Replace($oldLogia, $newLogia)

# Replace paramecia category
$oldParamecia = @"
    id: 'paramecia', label: 'Paramecia', elements: [
      { name: 'Edward Newgate', image: '/images/tapone/paramecia/op-t1newgate.webp' },
      { name: 'Trafalgar Law', image: '/images/tapone/paramecia/op-t1law.webp' },
      { name: 'Bartholomew Kuma', image: '/images/tapone/paramecia/op-t1kuma.webp' },
      { name: 'Magellan', image: '/images/tapone/paramecia/op-t1magellan.webp' },
      { name: 'Donquixote Doflamingo', image: '/images/tapone/paramecia/op-t1doflamingo.webp' },
      { name: 'Nico Robin', image: '/images/tapone/paramecia/op-t1robin.webp' },
      { name: 'Mr. 5', image: '/images/tapone/paramecia/op-t1mr5.webp' },
      { name: 'Sugar', image: '/images/tapone/paramecia/op-t1sugar.webp' },
      { name: 'Alvida', image: '/images/tapone/paramecia/op-t1alvida.webp' },
    ]
"@
$newParamecia = @"
    id: 'shadows', label: 'Shadows', elements: [
      { name: 'Igris', image: '/images/tapone/shadows/sl-t1igris.webp' },
      { name: 'Beru', image: '/images/tapone/shadows/sl-t1beru.webp' },
      { name: 'Bellion', image: '/images/tapone/shadows/sl-t1bellion.webp' },
      { name: 'Tank', image: '/images/tapone/shadows/sl-t1tank.webp' },
      { name: 'Iron', image: '/images/tapone/shadows/sl-t1iron.webp' },
      { name: 'Greed', image: '/images/tapone/shadows/sl-t1greed.webp' },
      { name: 'Tusk', image: '/images/tapone/shadows/sl-t1tusk.webp' },
      { name: 'Kaisel', image: '/images/tapone/shadows/sl-t1kaisel.webp' },
      { name: 'Fang', image: '/images/tapone/shadows/sl-t1fang.webp' },
    ]
"@
$c = $c.Replace($oldParamecia, $newParamecia)

# Replace zoan category
$oldZoan = @"
    id: 'zoan', label: 'Zoan', elements: [
      { name: 'Rob Lucci', image: '/images/tapone/zoan/op-t1luccy.webp' },
      { name: 'Jack', image: '/images/tapone/zoan/op-t1jack.webp' },
      { name: 'X Drake', image: '/images/tapone/zoan/op-t1drake.webp' },
      { name: 'Page One', image: '/images/tapone/zoan/op-t1pageone.webp' },
"@
$newZoan = @"
    id: 'bosses', label: 'Bosses', elements: [
      { name: 'Statue of God', image: '/images/tapone/bosses/sl-t1statueofgod.webp' },
      { name: 'Ant Queen', image: '/images/tapone/bosses/sl-t1antqueen.webp' },
      { name: 'Igris Boss', image: '/images/tapone/bosses/sl-t1igrisboss.webp' },
      { name: 'Vulcan', image: '/images/tapone/bosses/sl-t1vulcan.webp' },
"@
$c = $c.Replace($oldZoan, $newZoan)

# Replace rest of zoan elements
$c = $c.Replace("{ name: 'Who`u2019s Who', image: '/images/tapone/zoan/op-t1whoswho.webp' },", "{ name: 'Baruka', image: '/images/tapone/bosses/sl-t1baruka.webp' },")
$c = $c.Replace("      { name: 'Catarina Devon', image: '/images/tapone/zoan/op-t1catarinazoan.webp' },", "      { name: 'Kargalgan', image: '/images/tapone/bosses/sl-t1kargalgan.webp' },")
$c = $c.Replace("      { name: 'Babanuki', image: '/images/tapone/zoan/op-t1babanuki.webp' },", "      { name: 'Cerberus', image: '/images/tapone/bosses/sl-t1cerberus.webp' },")
$c = $c.Replace("      { name: 'Kaku', image: '/images/tapone/zoan/op-t1kaku.webp' },", "      { name: 'Spider Queen', image: '/images/tapone/bosses/sl-t1spiderqueen.webp' },")
$c = $c.Replace("      { name: 'Dalton', image: '/images/tapone/zoan/op-t1dalton.webp' },", "      { name: 'Ice Bear', image: '/images/tapone/bosses/sl-t1icebear.webp' },")

# Replace mythical-zoan category
$oldMythical = @"
    id: 'mythical-zoan', label: 'Mythical Zoan', elements: [
      { name: 'Luffy', image: '/images/tapone/mythical-zoan/op-t1luffy.webp' },
      { name: 'Kaido', image: '/images/tapone/mythical-zoan/op-t1kaido.webp' },
      { name: 'Sengoku', image: '/images/tapone/mythical-zoan/op-t1sengoku.webp' },
      { name: 'Marco', image: '/images/tapone/mythical-zoan/op-t1marco.webp' },
      { name: 'Yamato', image: '/images/tapone/mythical-zoan/op-t1yamato.webp' },
      { name: 'Catarina Devon', image: '/images/tapone/mythical-zoan/op-t1catarinadevon.webp' },
      { name: 'Orochi', image: '/images/tapone/mythical-zoan/op-t1orochi.webp' },
      { name: 'Onimaru', image: '/images/tapone/mythical-zoan/op-t1onimaru.webp' },
      { name: 'Stronger', image: '/images/tapone/mythical-zoan/op-t1stronger.webp' },
    ]
"@
$newMythical = @"
    id: 'rulers', label: 'Rulers', elements: [
      { name: 'Ruler of Light', image: '/images/tapone/rulers/sl-t1rulerlight.webp' },
      { name: 'Ruler of Destruction', image: '/images/tapone/rulers/sl-t1rulerdestruction.webp' },
      { name: 'Ruler of Beginning', image: '/images/tapone/rulers/sl-t1rulerbeginning.webp' },
      { name: 'Ruler of Waves', image: '/images/tapone/rulers/sl-t1rulerwaves.webp' },
      { name: 'Ruler of Iron Body', image: '/images/tapone/rulers/sl-t1ruleriron.webp' },
      { name: 'Ruler of Beastly Fang', image: '/images/tapone/rulers/sl-t1rulerfang.webp' },
      { name: 'Ruler of Tranquility', image: '/images/tapone/rulers/sl-t1rulertranquility.webp' },
      { name: 'Ruler of Frost', image: '/images/tapone/rulers/sl-t1rulerfrost.webp' },
      { name: 'Ruler of Shadows', image: '/images/tapone/rulers/sl-t1rulershadows.webp' },
    ]
"@
$c = $c.Replace($oldMythical, $newMythical)

# Replace ship category
$oldShip = @"
    id: 'ship', label: 'Ship', elements: [
      { name: 'Thousand Sunny', image: '/images/tapone/ship/op-t1thousandsunny.webp' },
      { name: 'Oro Jackson', image: '/images/tapone/ship/op-t1orojackson.webp' },
      { name: 'Red Force', image: '/images/tapone/ship/op-t1redforce.webp' },
      { name: 'Moby Dick', image: '/images/tapone/ship/op-t1mobydick.webp' },
      { name: 'Queen Mama Chanter', image: '/images/tapone/ship/op-t1queenmamachanter.webp' },
      { name: 'Noah', image: '/images/tapone/ship/op-t1noah.webp' },
      { name: 'Beast Pirates', image: '/images/tapone/ship/op-t1beastpiratesship.webp' },
      { name: 'Polar Tang', image: '/images/tapone/ship/op-t1polartang.webp' },
      { name: 'Germa 66', image: '/images/tapone/ship/op-t1germa66.webp' },
    ]
"@
$newShip = @"
    id: 'guilds', label: 'Guilds', elements: [
      { name: 'Ahjin Guild', image: '/images/tapone/guilds/sl-t1ahjin.webp' },
      { name: 'Hunters Guild', image: '/images/tapone/guilds/sl-t1hunters.webp' },
      { name: 'Korean Association', image: '/images/tapone/guilds/sl-t1korean.webp' },
      { name: 'Japanese Association', image: '/images/tapone/guilds/sl-t1japanese.webp' },
      { name: 'US Bureau', image: '/images/tapone/guilds/sl-t1usbureau.webp' },
      { name: 'Chinese Association', image: '/images/tapone/guilds/sl-t1chinese.webp' },
      { name: 'White Tiger Guild', image: '/images/tapone/guilds/sl-t1whitetiger.webp' },
      { name: 'Fame Guild', image: '/images/tapone/guilds/sl-t1fame.webp' },
      { name: 'Fiend Guild', image: '/images/tapone/guilds/sl-t1fiend.webp' },
    ]
"@
$c = $c.Replace($oldShip, $newShip)

# Replace creature category
$oldCreature = @"
    id: 'creature', label: 'Creature', elements: [
      { name: 'Zunesha', image: '/images/tapone/creature/op-t1zunesha.webp' },
      { name: 'Sea King', image: '/images/tapone/creature/op-t1seaking.webp' },
      { name: 'Dragon 13', image: '/images/tapone/creature/op-t1dragon13.webp' },
      { name: 'Smiley', image: '/images/tapone/creature/op-t1smiley.webp' },
      { name: 'Nola', image: '/images/tapone/creature/op-t1nola.webp' },
      { name: 'Laboon', image: '/images/tapone/creature/op-t1laboon.webp' },
      { name: 'Humandrill', image: '/images/tapone/creature/op-t1humandrill.webp' },
      { name: 'Surume', image: '/images/tapone/creature/op-t1surume.webp' },
      { name: 'Ucy', image: '/images/tapone/creature/op-t1ucy.webp' },
    ]
"@
$newCreature = @"
    id: 'gates', label: 'Gates', elements: [
      { name: 'S-Rank Gate', image: '/images/tapone/gates/sl-t1srankgate.webp' },
      { name: 'A-Rank Gate', image: '/images/tapone/gates/sl-t1arankgate.webp' },
      { name: 'B-Rank Gate', image: '/images/tapone/gates/sl-t1brankgate.webp' },
      { name: 'Red Gate', image: '/images/tapone/gates/sl-t1redgate.webp' },
      { name: 'Double Dungeon', image: '/images/tapone/gates/sl-t1doubledungeon.webp' },
      { name: 'Demon Castle', image: '/images/tapone/gates/sl-t1demoncastle.webp' },
      { name: 'Jeju Island', image: '/images/tapone/gates/sl-t1jejuisland.webp' },
      { name: 'Cartenon Temple', image: '/images/tapone/gates/sl-t1cartenon.webp' },
      { name: 'Kamish Gate', image: '/images/tapone/gates/sl-t1kamishgate.webp' },
    ]
"@
$c = $c.Replace($oldCreature, $newCreature)

# 2. Replace RANKS
$oldRanks = @"
const RANKS: RankInfo[] = [
  { rank: 1, title: '#1 PIRATE KING', bountyValue: 25_000_000_000 },
  { rank: 2, title: '#2 EMPEROR OF THE SEA', bountyValue: 15_000_000_000 },
  { rank: 3, title: '#3 LEGENDARY ADMIRAL', bountyValue: 10_000_000_000 },
  { rank: 4, title: '#4 FLEET ADMIRAL', bountyValue: 8_000_000_000 },
  { rank: 5, title: '#5 LEGEND OF THE SEAS', bountyValue: 6_000_000_000 },
  { rank: 6, title: '#6 WORLD GOVERNMENT ENEMY', bountyValue: 4_500_000_000 },
  { rank: 7, title: '#7 STRONGEST CREATURE', bountyValue: 3_500_000_000 },
  { rank: 8, title: '#8 WARLORD OF THE SEA', bountyValue: 2_800_000_000 },
  { rank: 9, title: '#9 FAMOUS CAPTAIN', bountyValue: 2_200_000_000 },
  { rank: 10, title: '#10 SUPERNOVA ELITE', bountyValue: 1_800_000_000 },
  { rank: 11, title: '#11 RESPECTED PIRATE', bountyValue: 1_400_000_000 },
  { rank: 12, title: '#12 SUPERNOVA', bountyValue: 1_000_000_000 },
  { rank: 13, title: '#13 ELITE BOUNTY HUNTER', bountyValue: 750_000_000 },
  { rank: 14, title: '#14 DANGEROUS PIRATE', bountyValue: 500_000_000 },
  { rank: 15, title: '#15 BOUNTY HUNTER', bountyValue: 300_000_000 },
  { rank: 16, title: '#16 PROMISING ROOKIE', bountyValue: 150_000_000 },
  { rank: 17, title: '#17 CREW MEMBER', bountyValue: 80_000_000 },
  { rank: 18, title: '#18 ROOKIE PIRATE', bountyValue: 30_000_000 },
  { rank: 19, title: '#19 SMALL THREAT', bountyValue: 5_000_000 },
  { rank: 20, title: '#20 ERRAND BOY', bountyValue: 100_000 },
];
"@
$newRanks = @"
const RANKS: RankInfo[] = [
  { rank: 1, title: '#1 SHADOW MONARCH', bountyValue: 25_000_000_000 },
  { rank: 2, title: '#2 ABSOLUTE BEING', bountyValue: 15_000_000_000 },
  { rank: 3, title: '#3 MONARCH', bountyValue: 10_000_000_000 },
  { rank: 4, title: '#4 RULER', bountyValue: 8_000_000_000 },
  { rank: 5, title: '#5 NATIONAL LEVEL', bountyValue: 6_000_000_000 },
  { rank: 6, title: '#6 NATION PROTECTOR', bountyValue: 4_500_000_000 },
  { rank: 7, title: '#7 SUPREME S-RANK', bountyValue: 3_500_000_000 },
  { rank: 8, title: '#8 ELITE S-RANK', bountyValue: 2_800_000_000 },
  { rank: 9, title: '#9 S-RANK HUNTER', bountyValue: 2_200_000_000 },
  { rank: 10, title: '#10 A-RANK ELITE', bountyValue: 1_800_000_000 },
  { rank: 11, title: '#11 A-RANK HUNTER', bountyValue: 1_400_000_000 },
  { rank: 12, title: '#12 B-RANK HUNTER', bountyValue: 1_000_000_000 },
  { rank: 13, title: '#13 C-RANK HUNTER', bountyValue: 750_000_000 },
  { rank: 14, title: '#14 D-RANK HUNTER', bountyValue: 500_000_000 },
  { rank: 15, title: '#15 E-RANK HUNTER', bountyValue: 300_000_000 },
  { rank: 16, title: '#16 AWAKENED ROOKIE', bountyValue: 150_000_000 },
  { rank: 17, title: '#17 GUILD MEMBER', bountyValue: 80_000_000 },
  { rank: 18, title: '#18 ROOKIE HUNTER', bountyValue: 30_000_000 },
  { rank: 19, title: '#19 WEAK HUNTER', bountyValue: 5_000_000 },
  { rank: 20, title: '#20 E-RANK PORTER', bountyValue: 100_000 },
];
"@
$c = $c.Replace($oldRanks, $newRanks)

# 3. Replace transition overlays
$c = $c.Replace("gf3 = haki, gf4 = sensei, gf5 = logia,", "gf3 = abilities, gf4 = mentors, gf5 = monarchs,")
$c = $c.Replace("gf6 = paramecia, gf7 = zoan, gf8 = mythical-zoan, gf9 = ship, gf10 = creature", "gf6 = shadows, gf7 = bosses, gf8 = rulers, gf9 = guilds, gf10 = gates")
$c = $c.Replace("  race:", "  power:")
$c = $c.Replace("  haki:", "  abilities:")
$c = $c.Replace("  sensei:", "  mentors:")
$c = $c.Replace("  logia:", "  monarchs:")
$c = $c.Replace("  paramecia:", "  shadows:")
$c = $c.Replace("  zoan:", "  bosses:")
$c = $c.Replace("  'mythical-zoan':", "  'rulers':")
$c = $c.Replace("  ship:", "  guilds:")
$c = $c.Replace("  creature:", "  gates:")
$c = $c.Replace("TRANSITION_OVERLAYS.race", "TRANSITION_OVERLAYS.power")
$c = $c.Replace("TRANSITION_OVERLAYS.haki", "TRANSITION_OVERLAYS.abilities")
$c = $c.Replace("TRANSITION_OVERLAYS.sensei", "TRANSITION_OVERLAYS.mentors")
$c = $c.Replace("TRANSITION_OVERLAYS.logia", "TRANSITION_OVERLAYS.monarchs")
$c = $c.Replace("TRANSITION_OVERLAYS.paramecia", "TRANSITION_OVERLAYS.shadows")
$c = $c.Replace("TRANSITION_OVERLAYS.zoan", "TRANSITION_OVERLAYS.bosses")
$c = $c.Replace("TRANSITION_OVERLAYS['mythical-zoan']", "TRANSITION_OVERLAYS['rulers']")
$c = $c.Replace("TRANSITION_OVERLAYS.ship", "TRANSITION_OVERLAYS.guilds")
$c = $c.Replace("TRANSITION_OVERLAYS.creature", "TRANSITION_OVERLAYS.gates")

[System.IO.File]::WriteAllText($tapOne, $c)
Write-Host "Updated TapOneGame.tsx"
