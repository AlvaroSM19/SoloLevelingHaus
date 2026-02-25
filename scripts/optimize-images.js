const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, '../public/images/games');
const OUTPUT_DIR = path.join(__dirname, '../public/images/games-optimized');

// Configuración de optimización
const CONFIG = {
  maxWidth: 800,  // Ancho máximo en píxeles
  quality: 80,    // Calidad WebP (0-100)
};

async function optimizeImages() {
  // Crear directorio de salida si no existe
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const files = fs.readdirSync(IMAGES_DIR).filter(f => 
    f.endsWith('.webp') || f.endsWith('.jpg') || f.endsWith('.png')
  );

  console.log(`\n🖼️  Optimizando ${files.length} imágenes...\n`);

  let totalOriginal = 0;
  let totalOptimized = 0;

  for (const file of files) {
    const inputPath = path.join(IMAGES_DIR, file);
    const outputPath = path.join(OUTPUT_DIR, file.replace(/\.(jpg|png)$/, '.webp'));
    
    const originalSize = fs.statSync(inputPath).size;
    totalOriginal += originalSize;

    try {
      const image = sharp(inputPath);
      const metadata = await image.metadata();
      
      // Redimensionar si es más ancho que maxWidth
      let pipeline = image;
      if (metadata.width > CONFIG.maxWidth) {
        pipeline = pipeline.resize(CONFIG.maxWidth, null, {
          withoutEnlargement: true,
          fit: 'inside'
        });
      }

      await pipeline
        .webp({ quality: CONFIG.quality })
        .toFile(outputPath);

      const optimizedSize = fs.statSync(outputPath).size;
      totalOptimized += optimizedSize;

      const reduction = ((1 - optimizedSize / originalSize) * 100).toFixed(1);
      const originalKB = (originalSize / 1024).toFixed(1);
      const optimizedKB = (optimizedSize / 1024).toFixed(1);

      console.log(`✅ ${file}`);
      console.log(`   ${originalKB} KB → ${optimizedKB} KB (${reduction}% reducción)\n`);
    } catch (err) {
      console.error(`❌ Error procesando ${file}:`, err.message);
    }
  }

  const totalReduction = ((1 - totalOptimized / totalOriginal) * 100).toFixed(1);
  console.log('═'.repeat(50));
  console.log(`📊 TOTAL: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB → ${(totalOptimized / 1024 / 1024).toFixed(2)} MB`);
  console.log(`🎯 Reducción total: ${totalReduction}%`);
  console.log(`\n📁 Imágenes optimizadas guardadas en: ${OUTPUT_DIR}`);
  console.log('\n💡 Para reemplazar las originales, ejecuta:');
  console.log('   npm run optimize-images:replace\n');
}

optimizeImages().catch(console.error);
