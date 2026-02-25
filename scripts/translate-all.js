/**
 * Auto-translate script: reads English translation JSON and generates
 * translation files for all 19 target languages using Google Translate (free).
 *
 * Usage: node scripts/translate-all.js
 *   or:  npm run translate
 *
 * Options:
 *   --force   Overwrite existing translation files
 *   --lang=xx Only translate to a specific language code
 */

const fs = require('fs');
const path = require('path');

// Target languages (all except 'en' which is the source)
const TARGET_LANGUAGES = [
  'es', 'zh', 'hi', 'fr', 'ar', 'bn', 'ru', 'pt',
  'ur', 'id', 'de', 'ja', 'sw', 'mr', 'te', 'tr',
  'ko', 'vi', 'it'
];

// Map API language codes to folder names (if needed)
const LANG_TO_FOLDER = {};

const LOCALES_DIR = path.join(__dirname, '..', 'public', 'locales');
const SOURCE_FILE = path.join(LOCALES_DIR, 'en', 'translation.json');

// Delay between API calls to avoid rate limiting
const DELAY_MS = 500;
// Batch size for translation (translate multiple strings at once)
const BATCH_SIZE = 20;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Flatten a nested JSON object into dot-notation keys
 * { a: { b: "hello" } } => { "a.b": "hello" }
 */
function flattenObject(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, fullKey));
    } else {
      result[fullKey] = value;
    }
  }
  return result;
}

/**
 * Unflatten dot-notation keys back to nested object
 * { "a.b": "hello" } => { a: { b: "hello" } }
 */
function unflattenObject(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const parts = key.split('.');
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!(parts[i] in current)) {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }
  return result;
}

/**
 * Protect interpolation placeholders like {{variable}} from being translated
 */
function protectPlaceholders(text) {
  const placeholders = [];
  const protected_ = text.replace(/\{\{(\w+)\}\}/g, (match, name) => {
    const token = `__PH${placeholders.length}__`;
    placeholders.push(match);
    return token;
  });
  return { text: protected_, placeholders };
}

function restorePlaceholders(text, placeholders) {
  let result = text;
  placeholders.forEach((ph, i) => {
    // Handle various ways the translator might mangle the token
    const patterns = [
      new RegExp(`__PH${i}__`, 'g'),
      new RegExp(`__ PH${i} __`, 'g'),
      new RegExp(`__PH ${i}__`, 'g'),
      new RegExp(`__ PH ${i} __`, 'g'),
      new RegExp(`__ph${i}__`, 'gi'),
    ];
    for (const pattern of patterns) {
      result = result.replace(pattern, ph);
    }
  });
  return result;
}

async function translateBatch(texts, targetLang) {
  // Dynamic import for ESM module
  const { translate } = await import('google-translate-api-x');

  const results = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);

    // Protect placeholders
    const protectedBatch = batch.map(t => protectPlaceholders(t));

    try {
      // Translate batch
      const responses = await translate(
        protectedBatch.map(p => p.text),
        { from: 'en', to: targetLang, forceTo: true }
      );

      // Process responses
      const responseArray = Array.isArray(responses) ? responses : [responses];
      for (let j = 0; j < responseArray.length; j++) {
        const translated = responseArray[j].text || protectedBatch[j].text;
        results.push(restorePlaceholders(translated, protectedBatch[j].placeholders));
      }
    } catch (error) {
      console.error(`    ⚠ Batch translation error (${targetLang}), falling back to originals:`, error.message);
      // Fall back to original English text
      batch.forEach(t => results.push(t));
    }

    if (i + BATCH_SIZE < texts.length) {
      await sleep(DELAY_MS);
    }
  }
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  const forceOverwrite = args.includes('--force');
  const langArg = args.find(a => a.startsWith('--lang='));
  const specificLang = langArg ? langArg.split('=')[1] : null;

  // Read source file
  if (!fs.existsSync(SOURCE_FILE)) {
    console.error('❌ Source file not found:', SOURCE_FILE);
    console.error('   Create public/locales/en/translation.json first.');
    process.exit(1);
  }

  const sourceJson = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf8'));
  const flatSource = flattenObject(sourceJson);
  const keys = Object.keys(flatSource);
  const values = Object.values(flatSource);

  console.log(`\n🌐 OnePieceHaus Auto-Translator`);
  console.log(`   Source: English (${keys.length} strings)`);
  console.log(`   Targets: ${specificLang || TARGET_LANGUAGES.join(', ')}\n`);

  const targets = specificLang ? [specificLang] : TARGET_LANGUAGES;

  for (const lang of targets) {
    const folderName = LANG_TO_FOLDER[lang] || lang;
    const outputDir = path.join(LOCALES_DIR, folderName);
    const outputFile = path.join(outputDir, 'translation.json');

    // Skip if exists and not --force
    if (fs.existsSync(outputFile) && !forceOverwrite) {
      // Merge: translate only missing keys
      const existing = JSON.parse(fs.readFileSync(outputFile, 'utf8'));
      const flatExisting = flattenObject(existing);
      const missingKeys = keys.filter(k => !(k in flatExisting));

      if (missingKeys.length === 0) {
        console.log(`  ✅ ${lang} — already up to date (${keys.length} strings)`);
        continue;
      }

      console.log(`  🔄 ${lang} — translating ${missingKeys.length} new strings...`);
      const missingValues = missingKeys.map(k => flatSource[k]);
      const translated = await translateBatch(missingValues, lang);

      // Merge
      missingKeys.forEach((key, i) => {
        flatExisting[key] = translated[i];
      });

      const merged = unflattenObject(flatExisting);
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(outputFile, JSON.stringify(merged, null, 2), 'utf8');
      console.log(`  ✅ ${lang} — updated (${keys.length} total strings)`);
    } else {
      console.log(`  🔄 ${lang} — translating ${values.length} strings...`);
      const translated = await translateBatch(values, lang);

      const flatTranslated = {};
      keys.forEach((key, i) => {
        flatTranslated[key] = translated[i];
      });

      const result = unflattenObject(flatTranslated);
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(outputFile, JSON.stringify(result, null, 2), 'utf8');
      console.log(`  ✅ ${lang} — done (${values.length} strings)`);
    }

    // Rate limit between languages
    await sleep(1000);
  }

  console.log(`\n🎉 Translation complete! Files saved to public/locales/\n`);
}

main().catch(err => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
