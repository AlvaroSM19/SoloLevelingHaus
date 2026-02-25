// SoloLevelingHaus - Solo Leveling Characters Database

export interface AnimeCharacter {
  id: string;
  name: string;
  crew: string | null; // Guild/Affiliation
  formerCrews?: string[]; // Former affiliations
  imageUrl: string;
  haki: boolean | null; // Has special abilities (awakened/powered)
  bounty: number | null; // Power level rating
  origin: string | null; // Country/Origin
  hakiTypes: string[]; // Ability types
  devilFruit: string | null; // Special skill/class
  features?: string[];
}

const ANIME_CHARACTERS: AnimeCharacter[] = [
// ===== MAIN CHARACTERS =====
{"id":"sl-jinwoo","name":"Sung Jinwoo","crew":"Ahjin Guild","imageUrl":"/images/characters/sl-jinwoo.webp","haki":true,"bounty":10000000000,"origin":"South Korea","hakiTypes":["Shadow Extraction","Ruler's Authority","Domain Expansion"],"devilFruit":"Shadow Monarch","features":["black-hair","protagonist","hunter"]},
{"id":"sl-haein","name":"Cha Hae-In","crew":"Hunters Guild","imageUrl":"/images/characters/sl-haein.webp","haki":true,"bounty":8500000000,"origin":"South Korea","hakiTypes":["Sword Mastery","Mana Sensing"],"devilFruit":"S-Rank Hunter","features":["female","blonde","sword"]},
{"id":"sl-jinah","name":"Sung Jinah","crew":"None","imageUrl":"/images/characters/sl-jinah.webp","haki":false,"bounty":null,"origin":"South Korea","hakiTypes":[],"devilFruit":null,"features":["female","black-hair","civilian"]},
{"id":"sl-jinho","name":"Yoo Jinho","crew":"Ahjin Guild","imageUrl":"/images/characters/sl-jinho.webp","haki":true,"bounty":500000000,"origin":"South Korea","hakiTypes":["Shield Mastery"],"devilFruit":"B-Rank Hunter","features":["brown-hair","comic-relief"]},
{"id":"sl-gunhee","name":"Go Gunhee","crew":"Korean Hunters Association","imageUrl":"/images/characters/sl-gunhee.webp","haki":true,"bounty":9000000000,"origin":"South Korea","hakiTypes":["Ruler's Authority","Immense Strength"],"devilFruit":"National Level Hunter","features":["old-man","white-hair","leader"]},
{"id":"sl-jongin","name":"Choi Jong-In","crew":"Hunters Guild","imageUrl":"/images/characters/sl-jongin.webp","haki":true,"bounty":7500000000,"origin":"South Korea","hakiTypes":["Fire Magic","Flame Emperor"],"devilFruit":"S-Rank Hunter","features":["glasses","mage"]},
{"id":"sl-baek","name":"Baek Yoonho","crew":"White Tiger Guild","imageUrl":"/images/characters/sl-baek.webp","haki":true,"bounty":7800000000,"origin":"South Korea","hakiTypes":["Beast Transformation","Enhanced Senses"],"devilFruit":"S-Rank Hunter","features":["muscular","beast"]},
{"id":"sl-dongsu","name":"Hwang Dongsoo","crew":"Scavenger Guild","imageUrl":"/images/characters/sl-dongsu.webp","haki":true,"bounty":7000000000,"origin":"USA","hakiTypes":["Immense Strength","Berserker"],"devilFruit":"S-Rank Hunter","features":["muscular","villain","bald"]},
{"id":"sl-sangshik","name":"Park Sang-Shik","crew":"Fame Guild","imageUrl":"/images/characters/sl-sangshik.webp","haki":true,"bounty":4000000000,"origin":"South Korea","hakiTypes":["Heavy Strike"],"devilFruit":"A-Rank Hunter","features":["male","tank"]},

// ===== SHADOW ARMY =====
{"id":"sl-igris","name":"Igris","crew":"Shadow Army","imageUrl":"/images/characters/sl-igris.webp","haki":true,"bounty":8000000000,"origin":"Shadow Realm","hakiTypes":["Sword Mastery","Shadow Enhancement"],"devilFruit":"Shadow Marshal","features":["knight","red-armor","shadow"]},
{"id":"sl-beru","name":"Beru","crew":"Shadow Army","imageUrl":"/images/characters/sl-beru.webp","haki":true,"bounty":8200000000,"origin":"Jeju Island","hakiTypes":["Regeneration","Poison","Flight"],"devilFruit":"Shadow Marshal","features":["insect","ant-king","shadow"]},
{"id":"sl-tank","name":"Tank","crew":"Shadow Army","imageUrl":"/images/characters/sl-tank.webp","haki":true,"bounty":5000000000,"origin":"Shadow Realm","hakiTypes":["Defense","Shield"],"devilFruit":"Shadow Knight","features":["bear","shadow","large"]},
{"id":"sl-iron","name":"Iron","crew":"Shadow Army","imageUrl":"/images/characters/sl-iron.webp","haki":true,"bounty":5500000000,"origin":"South Korea","hakiTypes":["Berserker","Immense Strength"],"devilFruit":"Shadow Knight","features":["berserker","shadow"]},
{"id":"sl-greed","name":"Greed","crew":"Shadow Army","imageUrl":"/images/characters/sl-greed.webp","haki":true,"bounty":4500000000,"origin":"Shadow Realm","hakiTypes":["Stealth","Assassination"],"devilFruit":"Shadow Knight","features":["assassin","shadow"]},
{"id":"sl-tusk","name":"Tusk","crew":"Shadow Army","imageUrl":"/images/characters/sl-tusk.webp","haki":true,"bounty":6000000000,"origin":"Red Gate","hakiTypes":["Ice Magic","Immense Strength"],"devilFruit":"Shadow Marshal","features":["orc","ice","shadow"]},
{"id":"sl-kaisel","name":"Kaisel","crew":"Shadow Army","imageUrl":"/images/characters/sl-kaisel.webp","haki":true,"bounty":5000000000,"origin":"Demon Castle","hakiTypes":["Flight","Speed"],"devilFruit":"Shadow Wyvern","features":["dragon","mount","shadow"]},
{"id":"sl-bellion","name":"Bellion","crew":"Shadow Army","imageUrl":"/images/characters/sl-bellion.webp","haki":true,"bounty":9000000000,"origin":"Shadow Realm","hakiTypes":["Sword Mastery","Shadow Enhancement","Domain"],"devilFruit":"Grand Marshal","features":["knight","shadow","strongest"]},
{"id":"sl-fang","name":"Fang","crew":"Shadow Army","imageUrl":"/images/characters/sl-fang.webp","haki":true,"bounty":4000000000,"origin":"Red Gate","hakiTypes":["Beast Fang","Speed"],"devilFruit":"Shadow Knight","features":["wolf","shadow","beast"]},
{"id":"sl-hawk","name":"Hawk","crew":"Shadow Army","imageUrl":"/images/characters/sl-hawk.webp","haki":true,"bounty":3000000000,"origin":"Shadow Realm","hakiTypes":["Speed","Flight"],"devilFruit":"Shadow Soldier","features":["bird","shadow","scout"]},
{"id":"sl-jima","name":"Jima","crew":"Shadow Army","imageUrl":"/images/characters/sl-jima.webp","haki":true,"bounty":4000000000,"origin":"Shadow Realm","hakiTypes":["Shadow Enhancement"],"devilFruit":"Shadow Soldier","features":["shadow","soldier"]},

// ===== MONARCHS =====
{"id":"sl-antares","name":"Antares","crew":"Monarchs","imageUrl":"/images/characters/sl-antares.webp","haki":true,"bounty":10000000000,"origin":"Beyond the Rift","hakiTypes":["Dragon's Fear","Breath of Destruction","Ruler's Authority"],"devilFruit":"Monarch of Destruction","features":["dragon","final-boss","monarch"]},
{"id":"sl-ashborn","name":"Ashborn","crew":"Rulers","formerCrews":["Monarchs"],"imageUrl":"/images/characters/sl-ashborn.webp","haki":true,"bounty":10000000000,"origin":"Beyond the Rift","hakiTypes":["Shadow Extraction","Ruler's Authority","Domain Expansion"],"devilFruit":"Shadow Monarch","features":["shadow","monarch","predecessor"]},
{"id":"sl-legia","name":"Legia","crew":"Monarchs","imageUrl":"/images/characters/sl-legia.webp","haki":true,"bounty":8500000000,"origin":"Beyond the Rift","hakiTypes":["Ice Control","Frost Domain"],"devilFruit":"Monarch of Frost","features":["ice","monarch","elf"]},
{"id":"sl-querehsha","name":"Querehsha","crew":"Monarchs","imageUrl":"/images/characters/sl-querehsha.webp","haki":true,"bounty":8000000000,"origin":"Beyond the Rift","hakiTypes":["Poison","Insect Control","Flight"],"devilFruit":"Monarch of Plagues","features":["female","insect","monarch"]},
{"id":"sl-baran","name":"Baran","crew":"Monarchs","imageUrl":"/images/characters/sl-baran.webp","haki":true,"bounty":9500000000,"origin":"Beyond the Rift","hakiTypes":["Lightning","Demon Army","Dragon Fear"],"devilFruit":"Monarch of White Flames","features":["demon","monarch","horns"]},
{"id":"sl-tarnak","name":"Tarnak","crew":"Monarchs","imageUrl":"/images/characters/sl-tarnak.webp","haki":true,"bounty":7000000000,"origin":"Beyond the Rift","hakiTypes":["Fang Control","Beast Army"],"devilFruit":"Monarch of Fangs","features":["beast","monarch"]},
{"id":"sl-yogumunt","name":"Yogumunt","crew":"Monarchs","imageUrl":"/images/characters/sl-yogumunt.webp","haki":true,"bounty":7500000000,"origin":"Beyond the Rift","hakiTypes":["Illusion","Deception"],"devilFruit":"Monarch of Transfiguration","features":["shapeshifter","monarch"]},
{"id":"sl-rakan","name":"Rakan","crew":"Monarchs","imageUrl":"/images/characters/sl-rakan.webp","haki":true,"bounty":8000000000,"origin":"Beyond the Rift","hakiTypes":["Immense Strength","Iron Body"],"devilFruit":"Monarch of Iron Body","features":["giant","monarch","muscular"]},
{"id":"sl-sillad","name":"Sillad","crew":"Monarchs","imageUrl":"/images/characters/sl-sillad.webp","haki":true,"bounty":7000000000,"origin":"Beyond the Rift","hakiTypes":["Plant Control","Nature"],"devilFruit":"Monarch of Beginning","features":["plant","monarch"]},

// ===== RULERS =====
{"id":"sl-ruler1","name":"Ruler of Light","crew":"Rulers","imageUrl":"/images/characters/sl-ruler1.webp","haki":true,"bounty":9500000000,"origin":"Beyond the Rift","hakiTypes":["Ruler's Authority","Light"],"devilFruit":"Ruler Fragment","features":["ruler","divine"]},
{"id":"sl-ruler2","name":"Ruler of Guidance","crew":"Rulers","imageUrl":"/images/characters/sl-ruler2.webp","haki":true,"bounty":9000000000,"origin":"Beyond the Rift","hakiTypes":["Ruler's Authority","Guidance"],"devilFruit":"Ruler Fragment","features":["ruler","divine"]},

// ===== INTERNATIONAL HUNTERS =====
{"id":"sl-thomas","name":"Thomas Andre","crew":"Scavenger Guild","imageUrl":"/images/characters/sl-thomas.webp","haki":true,"bounty":9500000000,"origin":"USA","hakiTypes":["Reinforcement","Capture","Collapse"],"devilFruit":"National Level Hunter","features":["muscular","bald","strongest-usa"]},
{"id":"sl-liuzhigang","name":"Liu Zhigang","crew":"Chinese Hunter Association","imageUrl":"/images/characters/sl-liuzhigang.webp","haki":true,"bounty":9200000000,"origin":"China","hakiTypes":["Ruler's Authority","Immense Strength"],"devilFruit":"National Level Hunter","features":["old-man","china"]},
{"id":"sl-christopher","name":"Christopher Reed","crew":"USA Hunter Bureau","imageUrl":"/images/characters/sl-christopher.webp","haki":true,"bounty":9000000000,"origin":"USA","hakiTypes":["Ruler's Authority","Telekinesis"],"devilFruit":"National Level Hunter","features":["glasses","usa"]},
{"id":"sl-jonas","name":"Jonas","crew":"European Hunters","imageUrl":"/images/characters/sl-jonas.webp","haki":true,"bounty":8500000000,"origin":"Germany","hakiTypes":["Ruler's Authority"],"devilFruit":"National Level Hunter","features":["male","europe"]},
{"id":"sl-siddharth","name":"Siddharth Bachchan","crew":"Indian Hunter Association","imageUrl":"/images/characters/sl-siddharth.webp","haki":true,"bounty":8000000000,"origin":"India","hakiTypes":["Ruler's Authority"],"devilFruit":"National Level Hunter","features":["male","india"]},
{"id":"sl-goto","name":"Goto Ryuji","crew":"Japanese Hunter Association","imageUrl":"/images/characters/sl-goto.webp","haki":true,"bounty":8800000000,"origin":"Japan","hakiTypes":["Sword Mastery","Enhanced Speed"],"devilFruit":"S-Rank Hunter","features":["japanese","sword"]},
{"id":"sl-lennart","name":"Lennart Niermann","crew":"European Hunters","imageUrl":"/images/characters/sl-lennart.webp","haki":true,"bounty":8200000000,"origin":"Germany","hakiTypes":["Shield Mastery","Holy Light"],"devilFruit":"S-Rank Hunter","features":["knight","shield","europe"]},
{"id":"sl-yuri","name":"Yuri Orloff","crew":"Russian Hunter Association","imageUrl":"/images/characters/sl-yuri.webp","haki":true,"bounty":7500000000,"origin":"Russia","hakiTypes":["Immense Strength","Ice"],"devilFruit":"S-Rank Hunter","features":["male","russia","muscular"]},

// ===== KOREAN HUNTERS (S-Rank) =====
{"id":"sl-lim","name":"Lim Tae-Gyu","crew":"Hunters Guild","imageUrl":"/images/characters/sl-lim.webp","haki":true,"bounty":7000000000,"origin":"South Korea","hakiTypes":["Telekinesis"],"devilFruit":"S-Rank Hunter","features":["male","telekinesis"]},
{"id":"sl-mah","name":"Ma Dongwook","crew":"Fame Guild","imageUrl":"/images/characters/sl-mah.webp","haki":true,"bounty":7200000000,"origin":"South Korea","hakiTypes":["Immense Strength","Tank"],"devilFruit":"S-Rank Hunter","features":["muscular","tank"]},
{"id":"sl-minbyunggu","name":"Min Byung-Gu","crew":"Korean Hunters Association","imageUrl":"/images/characters/sl-minbyunggu.webp","haki":true,"bounty":7500000000,"origin":"South Korea","hakiTypes":["Healing","Holy Light"],"devilFruit":"S-Rank Healer","features":["healer","male"]},

// ===== KOREAN HUNTERS (A/B/C Rank) =====
{"id":"sl-ahn","name":"Ahn Sangmin","crew":"Ahjin Guild","imageUrl":"/images/characters/sl-ahn.webp","haki":false,"bounty":100000000,"origin":"South Korea","hakiTypes":[],"devilFruit":"Guild Manager","features":["male","manager","glasses"]},
{"id":"sl-han","name":"Han Song-Yi","crew":"None","imageUrl":"/images/characters/sl-han.webp","haki":true,"bounty":600000000,"origin":"South Korea","hakiTypes":["Dagger Mastery"],"devilFruit":"B-Rank Hunter","features":["female","dagger"]},
{"id":"sl-park","name":"Park Heejin","crew":"Hunters Guild","imageUrl":"/images/characters/sl-park.webp","haki":true,"bounty":3000000000,"origin":"South Korea","hakiTypes":["Archery"],"devilFruit":"A-Rank Hunter","features":["female","archer"]},
{"id":"sl-kim","name":"Kim Chul","crew":"None","imageUrl":"/images/characters/sl-kim.webp","haki":true,"bounty":1500000000,"origin":"South Korea","hakiTypes":["Sword Mastery"],"devilFruit":"B-Rank Hunter","features":["male","sword"]},
{"id":"sl-lee","name":"Lee Juhee","crew":"None","imageUrl":"/images/characters/sl-lee.webp","haki":true,"bounty":2000000000,"origin":"South Korea","hakiTypes":["Healing"],"devilFruit":"B-Rank Healer","features":["female","healer","brown-hair"]},
{"id":"sl-song","name":"Song Chi-Yul","crew":"None","imageUrl":"/images/characters/sl-song.webp","haki":true,"bounty":800000000,"origin":"South Korea","hakiTypes":["Leadership"],"devilFruit":"C-Rank Hunter","features":["old-man","mentor"]},
{"id":"sl-woo","name":"Woo Jinchul","crew":"Korean Hunters Association","imageUrl":"/images/characters/sl-woo.webp","haki":true,"bounty":5500000000,"origin":"South Korea","hakiTypes":["Detection","Enhanced Speed"],"devilFruit":"A-Rank Hunter","features":["male","glasses","association"]},
{"id":"sl-kang","name":"Kang Tae-Shik","crew":"Korean Hunters Association","imageUrl":"/images/characters/sl-kang.webp","haki":true,"bounty":3500000000,"origin":"South Korea","hakiTypes":["Speed","Assassination"],"devilFruit":"B-Rank Hunter","features":["male","assassin","villain"]},
{"id":"sl-bora","name":"Yoo Su-Bora","crew":"None","imageUrl":"/images/characters/sl-bora.webp","haki":true,"bounty":1500000000,"origin":"South Korea","hakiTypes":["Spear Mastery"],"devilFruit":"B-Rank Hunter","features":["female","spear"]},
{"id":"sl-parkjongsu","name":"Park Jong-Su","crew":"White Tiger Guild","imageUrl":"/images/characters/sl-parkjongsu.webp","haki":true,"bounty":4500000000,"origin":"South Korea","hakiTypes":["Leadership","Tactics"],"devilFruit":"A-Rank Hunter","features":["male","leader"]},
{"id":"sl-hyunki","name":"Hyun Ki","crew":"White Tiger Guild","imageUrl":"/images/characters/sl-hyunki.webp","haki":true,"bounty":4000000000,"origin":"South Korea","hakiTypes":["Detection"],"devilFruit":"A-Rank Hunter","features":["male","scout"]},
{"id":"sl-yurim","name":"Park Yu-Rim","crew":"None","imageUrl":"/images/characters/sl-yurim.webp","haki":true,"bounty":800000000,"origin":"South Korea","hakiTypes":["Sword Mastery"],"devilFruit":"C-Rank Hunter","features":["female","sword"]},

// ===== DUNGEON BOSSES & MONSTERS =====
{"id":"sl-igris-boss","name":"Igris (Blood-Red Commander)","crew":"Demon Castle","imageUrl":"/images/characters/sl-igris-boss.webp","haki":true,"bounty":7500000000,"origin":"Demon Castle","hakiTypes":["Sword Mastery","Commander Aura"],"devilFruit":"Demon Commander","features":["knight","boss","red"]},
{"id":"sl-esil","name":"Esil Radiru","crew":"Demon Castle","imageUrl":"/images/characters/sl-esil.webp","haki":true,"bounty":3000000000,"origin":"Demon Castle","hakiTypes":["Demon Strength"],"devilFruit":"Demon Noble","features":["female","demon","horns","red-hair"]},
{"id":"sl-vulcan","name":"Vulcan","crew":"Demon Castle","imageUrl":"/images/characters/sl-vulcan.webp","haki":true,"bounty":5000000000,"origin":"Demon Castle","hakiTypes":["Fire","Hammer Strike"],"devilFruit":"Demon Boss","features":["demon","fire","boss"]},
{"id":"sl-metus","name":"Metus","crew":"Demon Castle","imageUrl":"/images/characters/sl-metus.webp","haki":true,"bounty":6000000000,"origin":"Demon Castle","hakiTypes":["Fear","Mind Control"],"devilFruit":"Demon Boss","features":["demon","boss"]},
{"id":"sl-baruka","name":"Baruka","crew":"None","imageUrl":"/images/characters/sl-baruka.webp","haki":true,"bounty":4500000000,"origin":"Red Gate","hakiTypes":["Ice Magic","Immense Strength"],"devilFruit":"High Orc Lord","features":["orc","boss","ice"]},
{"id":"sl-kargalgan","name":"Kargalgan","crew":"None","imageUrl":"/images/characters/sl-kargalgan.webp","haki":true,"bounty":6500000000,"origin":"Jeju Island","hakiTypes":["Poison","Regeneration","Flight"],"devilFruit":"Ant King","features":["insect","ant","boss"]},
{"id":"sl-statueofgod","name":"Statue of God","crew":"None","imageUrl":"/images/characters/sl-statueofgod.webp","haki":true,"bounty":10000000000,"origin":"Double Dungeon","hakiTypes":["Ruler's Authority","Divine Power"],"devilFruit":"Architect","features":["statue","boss","divine"]},
{"id":"sl-cerberus","name":"Cerberus","crew":"None","imageUrl":"/images/characters/sl-cerberus.webp","haki":true,"bounty":3500000000,"origin":"Demon Castle","hakiTypes":["Triple Heads","Fire Breath"],"devilFruit":"Demon Beast","features":["beast","three-heads","dog"]},
{"id":"sl-antqueen","name":"Ant Queen","crew":"None","imageUrl":"/images/characters/sl-antqueen.webp","haki":true,"bounty":7000000000,"origin":"Jeju Island","hakiTypes":["Reproduction","Command"],"devilFruit":"Queen Ant","features":["insect","queen","boss"]},
{"id":"sl-icebear","name":"Ice Bear","crew":"None","imageUrl":"/images/characters/sl-icebear.webp","haki":true,"bounty":3000000000,"origin":"C-Rank Gate","hakiTypes":["Ice Claws","Frost Armor"],"devilFruit":"Dungeon Boss","features":["beast","ice","boss"]},
{"id":"sl-spiderqueen","name":"Spider Queen","crew":"None","imageUrl":"/images/characters/sl-spiderqueen.webp","haki":true,"bounty":2500000000,"origin":"C-Rank Gate","hakiTypes":["Web Control","Poison"],"devilFruit":"Dungeon Boss","features":["spider","female","boss"]},
{"id":"sl-bluevenom","name":"Blue Venom Fang","crew":"None","imageUrl":"/images/characters/sl-bluevenom.webp","haki":true,"bounty":2000000000,"origin":"B-Rank Gate","hakiTypes":["Poison","Fangs"],"devilFruit":"Dungeon Boss","features":["snake","boss","poison"]},
{"id":"sl-statue1","name":"Stone Guardian","crew":"None","imageUrl":"/images/characters/sl-statue1.webp","haki":true,"bounty":5000000000,"origin":"Double Dungeon","hakiTypes":["Stone Body","Guardian"],"devilFruit":"Dungeon Guardian","features":["statue","guardian"]},
{"id":"sl-frost-general","name":"Frost General","crew":"Monarchs","imageUrl":"/images/characters/sl-frost-general.webp","haki":true,"bounty":7000000000,"origin":"Beyond the Rift","hakiTypes":["Ice","Commander"],"devilFruit":"Monarch General","features":["ice","general"]},
{"id":"sl-demon-general","name":"Demon General","crew":"Monarchs","imageUrl":"/images/characters/sl-demon-general.webp","haki":true,"bounty":7500000000,"origin":"Beyond the Rift","hakiTypes":["Lightning","Commander"],"devilFruit":"Monarch General","features":["demon","general"]},

// ===== SYSTEM & FAMILY =====
{"id":"sl-system","name":"The System","crew":"None","imageUrl":"/images/characters/sl-system.webp","haki":true,"bounty":null,"origin":"Unknown","hakiTypes":["Quest Assignment","Level Up","Store"],"devilFruit":"Architect Program","features":["system","ai","mysterious"]},
{"id":"sl-kyungja","name":"Park Kyung-Hye","crew":"None","imageUrl":"/images/characters/sl-kyungja.webp","haki":false,"bounty":null,"origin":"South Korea","hakiTypes":[],"devilFruit":null,"features":["female","mother","civilian"]},
{"id":"sl-suho","name":"Sung Suho","crew":"None","imageUrl":"/images/characters/sl-suho.webp","haki":true,"bounty":5000000000,"origin":"South Korea","hakiTypes":["Shadow Extraction"],"devilFruit":"Shadow Monarch Heir","features":["male","son","young"]},
{"id":"sl-ilhwan","name":"Sung Il-Hwan","crew":"Korean Hunters Association","imageUrl":"/images/characters/sl-ilhwan.webp","haki":true,"bounty":9000000000,"origin":"South Korea","hakiTypes":["Immense Strength","Ruler's Authority"],"devilFruit":"S-Rank Hunter","features":["father","male"]},

// ===== OTHER =====
{"id":"sl-yoo","name":"Yoo Myunghan","crew":"Yoojin Construction","imageUrl":"/images/characters/sl-yoo.webp","haki":false,"bounty":null,"origin":"South Korea","hakiTypes":[],"devilFruit":"Chairman","features":["male","businessman","old"]},
{"id":"sl-adam","name":"Adam White","crew":"USA Hunter Bureau","imageUrl":"/images/characters/sl-adam.webp","haki":false,"bounty":100000000,"origin":"USA","hakiTypes":[],"devilFruit":"Bureau Agent","features":["male","agent","usa"]},
{"id":"sl-matsumoto","name":"Matsumoto Shigeo","crew":"Japanese Hunter Association","imageUrl":"/images/characters/sl-matsumoto.webp","haki":false,"bounty":null,"origin":"Japan","hakiTypes":[],"devilFruit":"Association President","features":["male","old","japan"]},
{"id":"sl-kandiaru","name":"Kandiaru","crew":"None","imageUrl":"/images/characters/sl-kandiaru.webp","haki":true,"bounty":10000000000,"origin":"Beyond the Rift","hakiTypes":["System Design","Architect Power"],"devilFruit":"Architect","features":["architect","divine","villain"]},
{"id":"sl-selner","name":"Norma Selner","crew":"USA Hunter Bureau","imageUrl":"/images/characters/sl-selner.webp","haki":true,"bounty":null,"origin":"USA","hakiTypes":["Power Bestowal","Vision"],"devilFruit":"Upgrader","features":["female","mysterious","usa"]},
{"id":"sl-doctor","name":"Dr. Lee","crew":"Hospital","imageUrl":"/images/characters/sl-doctor.webp","haki":false,"bounty":null,"origin":"South Korea","hakiTypes":[],"devilFruit":null,"features":["male","doctor","civilian"]},
{"id":"sl-reporter","name":"Reporter Park","crew":"News Network","imageUrl":"/images/characters/sl-reporter.webp","haki":false,"bounty":null,"origin":"South Korea","hakiTypes":[],"devilFruit":null,"features":["male","reporter"]},
{"id":"sl-kumamoto","name":"Kumamoto","crew":"Japanese Hunter Association","imageUrl":"/images/characters/sl-kumamoto.webp","haki":true,"bounty":6000000000,"origin":"Japan","hakiTypes":["Sword Mastery"],"devilFruit":"A-Rank Hunter","features":["male","japan","sword"]},
];

// Helper functions for character data
export const getAllCharacters = (): AnimeCharacter[] => {
  return ANIME_CHARACTERS;
};

export const getCharacterByName = (name: string): AnimeCharacter | undefined => {
  return ANIME_CHARACTERS.find(char =>
    char.name.toLowerCase().includes(name.toLowerCase())
  );
};

export const getCharactersByCrew = (crew: string): AnimeCharacter[] => {
  return ANIME_CHARACTERS.filter(char => 
    char.crew && char.crew.toLowerCase().includes(crew.toLowerCase())
  );
};

export const getAllCrews = (): string[] => {
  const crews = new Set(ANIME_CHARACTERS.map(char => char.crew).filter(Boolean));
  return Array.from(crews as Set<string>).sort();
};

export const getAllOrigins = (): string[] => {
  const origins = new Set(ANIME_CHARACTERS.map(char => char.origin).filter(Boolean));
  return Array.from(origins as Set<string>).sort();
};

export const getRandomCharacter = (): AnimeCharacter => {
  const randomIndex = Math.floor(Math.random() * ANIME_CHARACTERS.length);
  return ANIME_CHARACTERS[randomIndex];
};

export const getCharactersByHaki = (hasHaki: boolean): AnimeCharacter[] => {
  return ANIME_CHARACTERS.filter(char => char.haki === hasHaki);
};

export const getCharactersByBountyRange = (min: number, max: number): AnimeCharacter[] => {
  return ANIME_CHARACTERS.filter(char => 
    char.bounty !== null && char.bounty >= min && char.bounty <= max
  );
};

// Characters with missing image files - exclude from visual games
export const CHARACTERS_WITHOUT_IMAGES = new Set<string>([
  'sl-sangshik', 'sl-fang', 'sl-hawk', 'sl-jima',
  'sl-bora', 'sl-parkjongsu', 'sl-hyunki', 'sl-yurim',
  'sl-metus', 'sl-cerberus', 'sl-icebear', 'sl-spiderqueen',
  'sl-bluevenom', 'sl-statue1', 'sl-frost-general', 'sl-demon-general',
  'sl-doctor', 'sl-reporter',
]);

// Get characters with valid images only (for visual games)
export const getCharactersWithImages = (): AnimeCharacter[] => {
  return ANIME_CHARACTERS.filter(char => !CHARACTERS_WITHOUT_IMAGES.has(char.id));
};

// Subset of characters used in Wordle, Pixel Royale, Emoji Riddle, and SoloLevelingdle
const GAME_SUBSET_IDS = new Set([
  'sl-jinwoo','sl-haein','sl-jinho','sl-gunhee','sl-jongin','sl-baek',
  'sl-dongsu','sl-igris','sl-beru','sl-tank','sl-iron','sl-greed',
  'sl-tusk','sl-kaisel','sl-bellion','sl-antares','sl-ashborn','sl-legia',
  'sl-querehsha','sl-baran','sl-tarnak','sl-yogumunt','sl-rakan','sl-sillad',
  'sl-thomas','sl-liuzhigang','sl-christopher','sl-jonas','sl-goto',
  'sl-lennart','sl-lim','sl-mah','sl-ahn','sl-han','sl-park','sl-kim',
  'sl-lee','sl-song','sl-igris-boss','sl-esil','sl-vulcan','sl-metus',
  'sl-baruka','sl-kargalgan','sl-statueofgod','sl-cerberus','sl-antqueen',
  'sl-minbyunggu','sl-system','sl-suho','sl-ilhwan','sl-woo','sl-adam',
  'sl-parkjongsu','sl-fang','sl-kandiaru','sl-selner',
  'sl-bora','sl-kang','sl-yuri','sl-frost-general','sl-demon-general',
  'sl-jinah','sl-kyungja','sl-sangshik','sl-siddharth',
  'sl-ruler1','sl-ruler2','sl-icebear','sl-spiderqueen',
  'sl-bluevenom','sl-statue1','sl-hyunki','sl-yurim',
  'sl-jima','sl-hawk',
]);

export const getSubsetCharacters = (): AnimeCharacter[] => {
  return ANIME_CHARACTERS.filter(c => GAME_SUBSET_IDS.has(c.id));
};

export const formatBounty = (bounty: number | null): string => {
  if (bounty === null || bounty === 0) return 'No rating';
  if (bounty >= 1000000000) return `${(bounty / 1000000000).toFixed(1)}B âš”`;
  if (bounty >= 1000000) return `${(bounty / 1000000).toFixed(0)}M âš”`;
  if (bounty >= 1000) return `${(bounty / 1000).toFixed(0)}K âš”`;
  return `${bounty} âš”`;
};
