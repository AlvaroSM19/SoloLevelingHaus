/**
 * Step 2: Convert remaining images to optimized WebP
 * Run after cleanup-and-optimize.mjs has deleted OP content
 */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const ROOT = 'C:/Users/papua/robloxdle/sololevelinghaus/public';

async function convertToWebp(inputPath, outputPath, options = {}) {
  const { width = null, quality = 80 } = options;
  try {
    const buffer = fs.readFileSync(inputPath); // Read into memory first
    let pipeline = sharp(buffer);
    if (width) pipeline = pipeline.resize(width);
    await pipeline.webp({ quality }).toFile(outputPath);
    const origSize = buffer.length;
    const newSize = fs.statSync(outputPath).size;
    const saved = ((1 - newSize / origSize) * 100).toFixed(1);
    console.log(`  ✓ ${path.basename(outputPath)} (${(newSize/1024).toFixed(1)}KB, -${saved}%)`);
    return true;
  } catch (e) {
    console.log(`  ✗ FAILED: ${path.basename(inputPath)}: ${e.message}`);
    return false;
  }
}

// ── 1. Convert SL character images (.jpg, .png) → .webp ──
console.log('── Converting character images to WebP ──');
const charDir = `${ROOT}/images/characters`;
const charFiles = fs.readdirSync(charDir).filter(f => /^sl-.*\.(jpg|jpeg|png)$/i.test(f));
const toDelete = [];

for (const file of charFiles) {
  const inputPath = path.join(charDir, file);
  const baseName = file.replace(/\.(jpg|jpeg|png)$/i, '');
  const outputPath = path.join(charDir, `${baseName}.webp`);
  const ok = await convertToWebp(inputPath, outputPath, { width: 400, quality: 82 });
  if (ok) toDelete.push(inputPath);
}
console.log(`✅ Converted ${toDelete.length}/${charFiles.length} character images\n`);

// ── 2. Convert wallpapers (.jpg, .jpeg, .png) → .webp ──
console.log('── Converting wallpaper images to WebP ──');
const wallDir = `${ROOT}/images/wallpapers`;
if (fs.existsSync(wallDir)) {
  const wallFiles = fs.readdirSync(wallDir).filter(f => /\.(jpg|jpeg|png)$/i.test(f));
  for (let i = 0; i < wallFiles.length; i++) {
    const file = wallFiles[i];
    const inputPath = path.join(wallDir, file);
    const outputPath = path.join(wallDir, `wallpaper${i + 1}.webp`);
    const ok = await convertToWebp(inputPath, outputPath, { width: 1920, quality: 85 });
    if (ok) toDelete.push(inputPath);
  }
  console.log(`✅ Converted ${wallFiles.length} wallpapers\n`);
}

// ── 3. Convert game cover images (.jpg, .jpeg, .png) → .webp ──
console.log('── Converting game cover images to WebP ──');
const gamesDir = `${ROOT}/images/games`;
if (fs.existsSync(gamesDir)) {
  const gameFiles = fs.readdirSync(gamesDir).filter(f => /\.(jpg|jpeg|png)$/i.test(f));
  for (let i = 0; i < gameFiles.length; i++) {
    const file = gameFiles[i];
    const inputPath = path.join(gamesDir, file);
    const outputPath = path.join(gamesDir, `game${i + 1}.webp`);
    const ok = await convertToWebp(inputPath, outputPath, { width: 1600, quality: 82 });
    if (ok) toDelete.push(inputPath);
  }
  console.log(`✅ Converted ${gameFiles.length} game covers\n`);
}

// ── 4. Delete originals with retry ──
console.log('── Deleting originals ──');
let deleted = 0;
let failed = 0;
for (const fp of toDelete) {
  try {
    // Small delay to release handles
    await new Promise(r => setTimeout(r, 50));
    fs.unlinkSync(fp);
    deleted++;
  } catch (e) {
    // Try with rename first
    try {
      const tmp = fp + '.deleteme';
      fs.renameSync(fp, tmp);
      fs.unlinkSync(tmp);
      deleted++;
    } catch (e2) {
      console.log(`  ⚠ Could not delete: ${path.basename(fp)} (${e2.code})`);
      failed++;
    }
  }
}
console.log(`✅ Deleted ${deleted} originals, ${failed} failed\n`);

// ── 5. Summary ──
console.log('── Remaining files ──');
for (const d of ['images/characters', 'images/wallpapers', 'images/games', 'images/sl']) {
  const full = path.join(ROOT, d);
  if (fs.existsSync(full)) {
    const files = fs.readdirSync(full);
    console.log(`\n${d}: ${files.length} files`);
    files.forEach(f => {
      const sz = fs.statSync(path.join(full, f)).size;
      console.log(`  ${f} (${(sz/1024).toFixed(1)}KB)`);
    });
  }
}

console.log('\n🎉 Image conversion complete!');
