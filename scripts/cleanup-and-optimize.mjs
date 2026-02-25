/**
 * Script to:
 * 1. Delete ALL One Piece images and assets
 * 2. Convert all remaining images (characters, wallpapers, games) to optimized WebP
 * 3. Clean up empty OP directories
 */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const ROOT = 'C:/Users/papua/robloxdle/sololevelinghaus/public';

// ── 1. DELETE ALL ONE PIECE CONTENT ──────────────────────────────

const deletePatterns = [
  // OP character images
  { dir: `${ROOT}/images/characters`, pattern: /^op-/ },
  // OP wallpapers folder
  { dir: `${ROOT}/images/op`, deleteAll: true },
  // OP tapone categories (all have op-t1* files)
  { dir: `${ROOT}/images/tapone/creature`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/haki`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/logia`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/mythical-zoan`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/paramecia`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/race`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/sensei`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/ship`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/strength`, deleteAll: true },
  { dir: `${ROOT}/images/tapone/zoan`, deleteAll: true },
  // OP gf (gacha) tapone images
  { dir: `${ROOT}/images/tapone`, pattern: /^gf\d+\.webp$/ },
  // OP assets folder
  { dir: `${ROOT}/assets/op`, deleteAll: true },
  // OP rank images
  { dir: `${ROOT}/assets/higher-lower/ranks`, pattern: /^op-/ },
  // OP branding
  { dir: `${ROOT}/branding`, pattern: /straw-hat/ },
  // OP games-ft images (these are OP-themed game thumbnails)
  { dir: `${ROOT}/images/games-ft`, pattern: /onepiecedleft/ },
  // OP wiki  
  { dir: `${ROOT}/wiki`, pattern: /marcoop/ },
];

let deletedCount = 0;

for (const rule of deletePatterns) {
  if (!fs.existsSync(rule.dir)) {
    console.log(`  SKIP (not found): ${rule.dir}`);
    continue;
  }

  if (rule.deleteAll) {
    const files = fs.readdirSync(rule.dir);
    for (const f of files) {
      const fp = path.join(rule.dir, f);
      fs.unlinkSync(fp);
      deletedCount++;
    }
    // Remove the empty directory
    fs.rmdirSync(rule.dir);
    console.log(`  DELETED DIR: ${rule.dir} (${files.length} files)`);
  } else if (rule.pattern) {
    const files = fs.readdirSync(rule.dir).filter(f => rule.pattern.test(f));
    for (const f of files) {
      fs.unlinkSync(path.join(rule.dir, f));
      deletedCount++;
    }
    console.log(`  DELETED ${files.length} files from ${rule.dir} matching ${rule.pattern}`);
  }
}

console.log(`\n✅ Total OP files deleted: ${deletedCount}\n`);

// ── 2. CONVERT REMAINING IMAGES TO OPTIMIZED WEBP ───────────────

async function convertToWebp(inputPath, outputPath, options = {}) {
  const { width = null, quality = 80 } = options;
  try {
    let pipeline = sharp(inputPath);
    if (width) pipeline = pipeline.resize(width);
    await pipeline.webp({ quality }).toFile(outputPath);
    const origSize = fs.statSync(inputPath).size;
    const newSize = fs.statSync(outputPath).size;
    const saved = ((1 - newSize / origSize) * 100).toFixed(1);
    console.log(`  ✓ ${path.basename(outputPath)} (${(newSize/1024).toFixed(1)}KB, -${saved}%)`);
    return true;
  } catch (e) {
    console.log(`  ✗ FAILED: ${path.basename(inputPath)}: ${e.message}`);
    return false;
  }
}

// 2a. Convert SL character images (.jpg, .png) → .webp
console.log('\n── Converting character images to WebP ──');
const charDir = `${ROOT}/images/characters`;
const charFiles = fs.readdirSync(charDir).filter(f => /^sl-.*\.(jpg|jpeg|png)$/i.test(f));
let convertedChars = 0;

for (const file of charFiles) {
  const inputPath = path.join(charDir, file);
  const baseName = file.replace(/\.(jpg|jpeg|png)$/i, '');
  const outputPath = path.join(charDir, `${baseName}.webp`);
  const ok = await convertToWebp(inputPath, outputPath, { width: 400, quality: 82 });
  if (ok) {
    fs.unlinkSync(inputPath); // Delete original
    convertedChars++;
  }
}
console.log(`✅ Converted ${convertedChars} character images\n`);

// 2b. Convert wallpapers (.jpg, .jpeg, .png) → .webp
console.log('── Converting wallpaper images to WebP ──');
const wallDir = `${ROOT}/images/wallpapers`;
const wallFiles = fs.readdirSync(wallDir).filter(f => /\.(jpg|jpeg|png)$/i.test(f));
let convertedWalls = 0;

for (let i = 0; i < wallFiles.length; i++) {
  const file = wallFiles[i];
  const inputPath = path.join(wallDir, file);
  const outputPath = path.join(wallDir, `wallpaper${i + 1}.webp`);
  const ok = await convertToWebp(inputPath, outputPath, { width: 1920, quality: 85 });
  if (ok) {
    fs.unlinkSync(inputPath);
    convertedWalls++;
  }
}
console.log(`✅ Converted ${convertedWalls} wallpapers\n`);

// 2c. Convert game cover images (.jpg, .jpeg, .png) → .webp
console.log('── Converting game cover images to WebP ──');
const gamesDir = `${ROOT}/images/games`;
const gameFiles = fs.readdirSync(gamesDir).filter(f => /\.(jpg|jpeg|png)$/i.test(f));
let convertedGames = 0;

for (let i = 0; i < gameFiles.length; i++) {
  const file = gameFiles[i];
  const inputPath = path.join(gamesDir, file);
  const outputPath = path.join(gamesDir, `game${i + 1}.webp`);
  const ok = await convertToWebp(inputPath, outputPath, { width: 1600, quality: 82 });
  if (ok) {
    fs.unlinkSync(inputPath);
    convertedGames++;
  }
}
console.log(`✅ Converted ${convertedGames} game covers\n`);

// ── 3. SUMMARY ──────────────────────────────────────────────────

// List remaining files in key dirs
console.log('\n── Remaining files ──');
for (const d of ['images/characters', 'images/wallpapers', 'images/games', 'images/sl']) {
  const full = path.join(ROOT, d);
  if (fs.existsSync(full)) {
    const files = fs.readdirSync(full);
    console.log(`${d}: ${files.length} files`);
    files.forEach(f => console.log(`  ${f}`));
  }
}

console.log('\n🎉 Cleanup and optimization complete!');
