const https = require('https');
const fs = require('fs');
const path = require('path');

const DEST_DIR = path.join(__dirname, '..', 'public', 'images', 'characters');

const MISSING_IMAGES = [
  {
    id: 'sl-iron',
    url: 'https://static.wikia.nocookie.net/solo-leveling/images/e/e3/Iron_3.jpeg/revision/latest?cb=20250130114211',
    ext: '.jpg'
  },
  {
    id: 'sl-greed',
    url: 'https://static.wikia.nocookie.net/solo-leveling/images/2/2f/Greed2.jpg/revision/latest?cb=20210420162307',
    ext: '.jpg'
  },
  {
    id: 'sl-tank',
    url: 'https://static.wikia.nocookie.net/solo-leveling/images/b/bd/Tank4.jpg/revision/latest?cb=20250130135752',
    ext: '.jpg'
  },
  {
    id: 'sl-kang',
    url: 'https://static.wikia.nocookie.net/solo-leveling/images/4/42/Kang_Taeshik_ragnarok.png/revision/latest?cb=20250806192656',
    ext: '.png'
  }
];

function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
    const doRequest = (reqUrl, redirects = 0) => {
      if (redirects > 5) return reject(new Error('Too many redirects'));
      
      const mod = reqUrl.startsWith('https') ? https : require('http');
      mod.get(reqUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return doRequest(res.headers.location, redirects + 1);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${reqUrl}`));
        }
        const file = fs.createWriteStream(destPath);
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
        file.on('error', reject);
      }).on('error', reject);
    };
    doRequest(url);
  });
}

async function main() {
  for (const img of MISSING_IMAGES) {
    const destPath = path.join(DEST_DIR, `${img.id}${img.ext}`);
    if (fs.existsSync(destPath)) {
      console.log(`SKIP: ${img.id}${img.ext} already exists`);
      continue;
    }
    try {
      console.log(`Downloading ${img.id}...`);
      await downloadImage(img.url, destPath);
      const stats = fs.statSync(destPath);
      console.log(`  OK: ${img.id}${img.ext} (${(stats.size / 1024).toFixed(1)} KB)`);
    } catch (err) {
      console.log(`  FAIL: ${img.id} - ${err.message}`);
    }
  }
  console.log('\nDone!');
}

main();
