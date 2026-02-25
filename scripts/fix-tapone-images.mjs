/**
 * Fix TapOne image paths: remap /images/tapone/xxx/sl-t1yyy.webp → /images/characters/sl-yyy.webp
 * Also update tapone-assets.ts
 */
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve('.');

// ---- TapOneGame.tsx ----
const taponeFile = path.join(ROOT, 'src', 'components', 'TapOneGame.tsx');
let tapone = fs.readFileSync(taponeFile, 'utf8');

// Generic pattern: /images/tapone/<folder>/sl-t1<name>.webp → /images/characters/sl-<name>.webp
tapone = tapone.replace(/\/images\/tapone\/[a-z-]+\/sl-t1([a-z0-9-]+)\.webp/g, '/images/characters/sl-$1.webp');

// Fix specific known mismatches (character image filenames that don't match the tapone naming)
// Igris Boss was sl-t1igrisboss but character image is sl-igris-boss
// Ant Queen was sl-t1antqueen but character file is sl-antqueen
// Statue of God was sl-t1statueofgod → sl-statueofgod
// Liu Zhigang was sl-t1liuzhigang → sl-liuzhigang
// Spider Queen - no character image, use placeholder
// Ice Bear - no character image, use placeholder  
// Cerberus - no character image, use placeholder
// Fang - no character image (sl-fang doesn't exist)
// Doctor - no character image
// Sangshik Yoo - no character image

// For abstract categories (Abilities, Rank, Gates, Guilds) map to representative characters
const abilityMap = {
  'sl-shadowextract': 'sl-jinwoo',
  'sl-rulersauth': 'sl-ruler1',
  'sl-domain': 'sl-antares',
  'sl-swordmastery': 'sl-igris',
  'sl-firemagic': 'sl-jongin',
  'sl-manasensing': 'sl-haein',
  'sl-shieldmastery': 'sl-tank',
  'sl-healing': 'sl-selner',
  'sl-stealth': 'sl-esil',
};

const rankMap = {
  'sl-national': 'sl-jinwoo',
  'sl-srank': 'sl-thomas',
  'sl-arank': 'sl-haein',
  'sl-brank': 'sl-baek',
  'sl-crank': 'sl-park',
  'sl-drank': 'sl-kim',
  'sl-erank': 'sl-jinho',
  'sl-reawakened': 'sl-ilhwan',
  'sl-civilian': 'sl-jinah',
};

const gateMap = {
  'sl-srankgate': 'sl-jinwoo',
  'sl-arankgate': 'sl-thomas',
  'sl-brankgate': 'sl-baek',
  'sl-redgate': 'sl-goto',
  'sl-doubledungeon': 'sl-statueofgod',
  'sl-demoncastle': 'sl-baran',
  'sl-jejuisland': 'sl-antqueen',
  'sl-cartenon': 'sl-ashborn',
  'sl-kamishgate': 'sl-adam',
};

const guildMap = {
  'sl-ahjin': 'sl-jinwoo',
  'sl-hunters': 'sl-haein',
  'sl-korean': 'sl-gunhee',
  'sl-japanese': 'sl-goto',
  'sl-usbureau': 'sl-adam',
  'sl-chinese': 'sl-liuzhigang',
  'sl-whitetiger': 'sl-baek',
  'sl-fame': 'sl-mah',
  'sl-fiend': 'sl-dongsu',
};

const mentorMap = {
  'sl-system': 'sl-system',
  'sl-ashborn': 'sl-ashborn',
  'sl-gunhee': 'sl-gunhee',
  'sl-ilhwan': 'sl-ilhwan',
  'sl-selner': 'sl-selner',
  'sl-esil': 'sl-esil',
  'sl-kandiaru': 'sl-kandiaru',
  'sl-sangshik': 'sl-song',  // closest match
  'sl-doctor': 'sl-lim',     // closest match
};

const rulerMap = {
  'sl-rulerlight': 'sl-ruler1',
  'sl-rulerdestruction': 'sl-ruler2',
  'sl-rulerbeginning': 'sl-ashborn',
  'sl-rulerwaves': 'sl-ruler1',
  'sl-ruleriron': 'sl-ruler2',
  'sl-rulerfang': 'sl-ruler1',
  'sl-rulertranquility': 'sl-ruler2',
  'sl-rulerfrost': 'sl-ruler1',
  'sl-rulershadows': 'sl-ashborn',
};

// Some character names from tapone that don't have direct character image matches
const fallbackMap = {
  'sl-spiderqueen': 'sl-baruka',  // no spider queen image, use another boss
  'sl-icebear': 'sl-vulcan',     // no ice bear, use another boss
  'sl-cerberus': 'sl-kargalgan', // no cerberus
  'sl-fang': 'sl-greed',         // no fang shadow image  
  'sl-igrisboss': 'sl-igris-boss', // has hyphenated version
};

// Merge all maps
const allMaps = { ...abilityMap, ...rankMap, ...gateMap, ...guildMap, ...mentorMap, ...rulerMap, ...fallbackMap };

for (const [from, to] of Object.entries(allMaps)) {
  const regex = new RegExp(`/images/characters/${from}\\.webp`, 'g');
  tapone = tapone.replace(regex, `/images/characters/${to}.webp`);
}

fs.writeFileSync(taponeFile, tapone, 'utf8');
console.log('✅ TapOneGame.tsx updated');

// ---- tapone-assets.ts ----
const assetsFile = path.join(ROOT, 'src', 'lib', 'tapone-assets.ts');
let assets = fs.readFileSync(assetsFile, 'utf8');

// Same pattern replacement
assets = assets.replace(/\/images\/tapone\/[a-z-]+\/sl-t1([a-z0-9-]+)\.webp/g, '/images/characters/sl-$1.webp');

for (const [from, to] of Object.entries(allMaps)) {
  const regex = new RegExp(`/images/characters/${from}\\.webp`, 'g');
  assets = assets.replace(regex, `/images/characters/${to}.webp`);
}

fs.writeFileSync(assetsFile, assets, 'utf8');
console.log('✅ tapone-assets.ts updated');

// ---- Verify all images exist ----
const imageDir = path.join(ROOT, 'public', 'images', 'characters');
const availableImages = new Set(fs.readdirSync(imageDir));

// Extract all image paths from updated TapOneGame.tsx
const updatedTapone = fs.readFileSync(taponeFile, 'utf8');
const imageRefs = [...updatedTapone.matchAll(/\/images\/characters\/(sl-[a-z0-9-]+\.webp)/g)];
const missing = new Set();
for (const m of imageRefs) {
  if (!availableImages.has(m[1])) {
    missing.add(m[1]);
  }
}
if (missing.size > 0) {
  console.log('⚠️  Missing images (will fallback):');
  for (const m of missing) console.log('  -', m);
} else {
  console.log('✅ All referenced character images exist');
}
