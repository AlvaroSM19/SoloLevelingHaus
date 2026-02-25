/**
 * Script to download Solo Leveling character images from the Fandom Wiki
 * Uses the MediaWiki API to find main portrait images for each character page
 * then downloads them to public/images/characters/
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'images', 'characters');

// Map: character ID -> wiki page title(s) to try
const CHARACTER_WIKI_MAP = {
  // ===== MAIN CHARACTERS =====
  'sl-jinwoo': 'Sung_Jinwoo',
  'sl-haein': 'Cha_Hae-In',
  'sl-jinah': 'Sung_Jinah',
  'sl-jinho': 'Yoo_Jinho',
  'sl-gunhee': 'Go_Gunhee',
  'sl-jongin': 'Choi_Jong-In',
  'sl-baek': 'Baek_Yoonho',
  'sl-dongsu': 'Hwang_Dongsoo',
  
  // ===== SHADOW ARMY =====
  'sl-igris': 'Igris',
  'sl-beru': 'Beru',
  'sl-tank': 'Tank_(Shadow)',
  'sl-iron': 'Iron_(Shadow)',
  'sl-greed': 'Greed_(Shadow)',
  'sl-tusk': 'Tusk',
  'sl-kaisel': 'Kaisel',
  'sl-bellion': 'Bellion',
  
  // ===== MONARCHS =====
  'sl-antares': 'Antares',
  'sl-ashborn': 'Ashborn',
  'sl-legia': 'Legia',
  'sl-querehsha': 'Querehsha',
  'sl-baran': 'Baran',
  'sl-tarnak': 'Tarnak',
  'sl-yogumunt': 'Yogumunt',
  'sl-rakan': 'Rakan',
  'sl-sillad': 'Sillad',
  
  // ===== RULERS =====
  'sl-ruler1': 'Rulers',
  'sl-ruler2': 'Rulers',
  
  // ===== INTERNATIONAL HUNTERS =====
  'sl-thomas': 'Thomas_Andre',
  'sl-liuzhigang': 'Liu_Zhigang',
  'sl-christopher': 'Christopher_Reed',
  'sl-jonas': 'Jonas',
  'sl-siddharth': 'Siddharth_Bachchan',
  'sl-goto': 'Goto_Ryuji',
  'sl-lennart': 'Lennart_Niermann',
  'sl-yuri': 'Yuri_Orloff',
  
  // ===== KOREAN HUNTERS (S-Rank) =====
  'sl-lim': 'Lim_Tae-Gyu',
  'sl-mah': 'Ma_Dongwook',
  'sl-minbyunggu': 'Min_Byung-Gyu',
  
  // ===== KOREAN HUNTERS (A/B/C Rank) =====
  'sl-ahn': 'Ahn_Sangmin',
  'sl-han': 'Han_Song-Yi',
  'sl-park': 'Park_Heejin',
  'sl-kim': 'Kim_Chul',
  'sl-lee': 'Lee_Joohee',
  'sl-song': 'Song_Chi-Yul',
  'sl-woo': 'Woo_Jinchul',
  'sl-kang': 'Kang_Tae-Shik',
  'sl-parkjongsu': 'Park_Jong-Su',
  
  // ===== DUNGEON BOSSES & MONSTERS =====
  'sl-igris-boss': 'Igris',
  'sl-esil': 'Esil_Radiru',
  'sl-vulcan': 'Vulcan',
  'sl-baruka': 'Baruka',
  'sl-kargalgan': 'Kargalgan',
  'sl-statueofgod': 'Statue_of_God',
  'sl-cerberus': 'Cerberus_(Solo_Leveling)',
  'sl-antqueen': 'Ant_Queen',
  
  // ===== SYSTEM & FAMILY =====
  'sl-system': 'System',
  'sl-kyungja': 'Park_Kyung-Hye',
  'sl-suho': 'Sung_Suho',
  'sl-ilhwan': 'Sung_Il-Hwan',
  
  // ===== OTHER =====
  'sl-yoo': 'Yoo_Myunghan',
  'sl-adam': 'Adam_White',
  'sl-matsumoto': 'Matsumoto_Shigeo',
  'sl-kandiaru': 'Kandiaru',
  'sl-selner': 'Norma_Selner',
  'sl-kumamoto': 'Atsushi_Kumamoto',
};

// Characters that don't have wiki pages - we'll skip them
const SKIP_CHARS = [
  'sl-sangshik', 'sl-fang', 'sl-hawk', 'sl-jima', 
  'sl-bora', 'sl-hyunki', 'sl-yurim',
  'sl-icebear', 'sl-spiderqueen', 'sl-bluevenom', 'sl-statue1',
  'sl-frost-general', 'sl-demon-general',
  'sl-doctor', 'sl-reporter', 'sl-metus'
];

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, { headers: { 'User-Agent': 'SoloLevelingHaus/1.0 (image-downloader)' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return fetchJSON(res.headers.location).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } 
        catch(e) { reject(new Error(`JSON parse error: ${e.message}\nData: ${data.substring(0, 200)}`)); }
      });
      res.on('error', reject);
    }).on('error', reject);
  });
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, { 
      headers: { 
        'User-Agent': 'SoloLevelingHaus/1.0 (image-downloader)',
        'Accept': 'image/*'
      } 
    }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return downloadFile(res.headers.location, destPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        res.resume();
        return;
      }
      const file = fs.createWriteStream(destPath);
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(destPath); });
      file.on('error', (err) => { fs.unlink(destPath, () => {}); reject(err); });
    }).on('error', reject);
  });
}

async function getWikiImageUrl(pageTitle) {
  // Use the MediaWiki API to get the main image from a page
  const apiUrl = `https://solo-leveling.fandom.com/api.php?action=query&titles=${encodeURIComponent(pageTitle)}&prop=pageimages&format=json&pithumbsize=400`;
  
  try {
    const data = await fetchJSON(apiUrl);
    const pages = data.query?.pages;
    if (!pages) return null;
    
    const page = Object.values(pages)[0];
    if (page?.thumbnail?.source) {
      return page.thumbnail.source;
    }
    
    // If no pageimage, try to get images from the page
    const imagesUrl = `https://solo-leveling.fandom.com/api.php?action=query&titles=${encodeURIComponent(pageTitle)}&prop=images&format=json&imlimit=5`;
    const imagesData = await fetchJSON(imagesUrl);
    const imagesPages = imagesData.query?.pages;
    if (!imagesPages) return null;
    
    const imagesPage = Object.values(imagesPages)[0];
    const images = imagesPage?.images;
    if (!images || images.length === 0) return null;
    
    // Filter for character portrait images (skip icons, logos, etc.)
    const portraitImage = images.find(img => {
      const title = img.title.toLowerCase();
      return (title.includes('.png') || title.includes('.jpg')) && 
             !title.includes('icon') && !title.includes('logo') && 
             !title.includes('insignia') && !title.includes('flag');
    }) || images[0];
    
    // Get the actual URL for this image
    const imageInfoUrl = `https://solo-leveling.fandom.com/api.php?action=query&titles=${encodeURIComponent(portraitImage.title)}&prop=imageinfo&iiprop=url|size&iiurlwidth=400&format=json`;
    const imageInfoData = await fetchJSON(imageInfoUrl);
    const imageInfoPages = imageInfoData.query?.pages;
    if (!imageInfoPages) return null;
    
    const imageInfoPage = Object.values(imageInfoPages)[0];
    return imageInfoPage?.imageinfo?.[0]?.thumburl || imageInfoPage?.imageinfo?.[0]?.url || null;
  } catch (err) {
    console.error(`  API error for ${pageTitle}: ${err.message}`);
    return null;
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  // Create output directory
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  const entries = Object.entries(CHARACTER_WIKI_MAP);
  const total = entries.length;
  let downloaded = 0;
  let failed = 0;
  let skipped = 0;
  const failedChars = [];
  
  console.log(`\n🔍 Downloading ${total} character images from Solo Leveling Wiki...\n`);
  
  for (let i = 0; i < entries.length; i++) {
    const [charId, wikiPage] = entries[i];
    const destFile = path.join(OUTPUT_DIR, `${charId}.webp`);
    const destFileJpg = path.join(OUTPUT_DIR, `${charId}.jpg`);
    const destFilePng = path.join(OUTPUT_DIR, `${charId}.png`);
    
    // Check if we already have an image (any format)
    if (fs.existsSync(destFile) && fs.statSync(destFile).size > 1000) {
      console.log(`  [${i+1}/${total}] ⏭️  ${charId} - already exists`);
      skipped++;
      continue;
    }
    if (fs.existsSync(destFileJpg) && fs.statSync(destFileJpg).size > 1000) {
      console.log(`  [${i+1}/${total}] ⏭️  ${charId} - already exists (.jpg)`);
      skipped++;
      continue;
    }
    if (fs.existsSync(destFilePng) && fs.statSync(destFilePng).size > 1000) {
      console.log(`  [${i+1}/${total}] ⏭️  ${charId} - already exists (.png)`);
      skipped++;
      continue;
    }
    
    console.log(`  [${i+1}/${total}] 🔍 ${charId} → wiki:${wikiPage}`);
    
    const imageUrl = await getWikiImageUrl(wikiPage);
    
    if (!imageUrl) {
      console.log(`  [${i+1}/${total}] ❌ ${charId} - no image found`);
      failed++;
      failedChars.push(charId);
      await sleep(300);
      continue;
    }
    
    // Determine extension from URL
    let ext = '.jpg';
    if (imageUrl.includes('.png')) ext = '.png';
    const finalDest = path.join(OUTPUT_DIR, `${charId}${ext}`);
    
    try {
      await downloadFile(imageUrl, finalDest);
      const size = fs.statSync(finalDest).size;
      console.log(`  [${i+1}/${total}] ✅ ${charId} - ${(size/1024).toFixed(1)}KB`);
      downloaded++;
    } catch (err) {
      console.log(`  [${i+1}/${total}] ❌ ${charId} - download failed: ${err.message}`);
      failed++;
      failedChars.push(charId);
    }
    
    // Be nice to the wiki - small delay between requests
    await sleep(500);
  }
  
  console.log(`\n${'='.repeat(50)}`);
  console.log(`📊 Results:`);
  console.log(`   ✅ Downloaded: ${downloaded}`);
  console.log(`   ⏭️  Skipped (existing): ${skipped}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📁 Skipped (no wiki page): ${SKIP_CHARS.length}`);
  
  if (failedChars.length > 0) {
    console.log(`\n   Failed characters: ${failedChars.join(', ')}`);
  }
  
  console.log(`\n   Characters without wiki pages (need manual images):`);
  console.log(`   ${SKIP_CHARS.join(', ')}`);
  
  // Now update anime-data.ts to use the correct file extensions
  console.log(`\n🔄 Checking downloaded files...`);
  const files = fs.readdirSync(OUTPUT_DIR);
  const charFiles = files.filter(f => f.startsWith('sl-'));
  console.log(`   Found ${charFiles.length} character image files in ${OUTPUT_DIR}`);
  
  // Create a mapping of what we have
  const imageMap = {};
  for (const f of charFiles) {
    const id = f.replace(/\.(webp|jpg|png|jpeg)$/, '');
    const ext = path.extname(f);
    imageMap[id] = ext;
  }
  
  console.log(`\n✨ Done! Now update anime-data.ts imageUrl paths to match actual file extensions.`);
  console.log(`   Example: "/images/characters/sl-jinwoo.jpg" instead of ".webp"\n`);
}

main().catch(console.error);
