const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SVG_PATH = path.join(__dirname, '..', 'public', 'favicon.svg');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

async function generateFavicons() {
  const svgBuffer = fs.readFileSync(SVG_PATH);
  
  // Generate different sizes
  const sizes = [
    { name: 'favicon-16x16.png', size: 16 },
    { name: 'favicon-32x32.png', size: 32 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 },
  ];

  for (const { name, size } of sizes) {
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(PUBLIC_DIR, name));
    console.log(`✓ Generated ${name}`);
  }

  // Generate ICO (using 32x32 PNG as base)
  // Note: Sharp doesn't support ICO directly, but browsers accept PNG as favicon
  
  console.log('\n✅ All favicons generated successfully!');
}

generateFavicons().catch(console.error);
