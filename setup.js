/**
 * setup.js — run once to download face detection models locally
 * Usage: node setup.js
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const MODELS_DIR = path.join(__dirname, 'src', 'models');

// Correct source: raw GitHub files (not npm CDN which 404s for binary weight files)
const BASE_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
const FILES = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_landmark_68_tiny_model-weights_manifest.json',
  'face_landmark_68_tiny_model-shard1',
];

if (!fs.existsSync(MODELS_DIR)) fs.mkdirSync(MODELS_DIR, { recursive: true });

// Follow redirects (GitHub raw redirects to a CDN)
function get(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const req = (u) => {
      https.get(u, res => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          file.close();
          return req(res.headers.location); // follow redirect
        }
        if (res.statusCode !== 200) {
          file.close();
          fs.unlink(dest, () => {});
          return reject(new Error(`HTTP ${res.statusCode} for ${u}`));
        }
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
      }).on('error', err => { file.close(); fs.unlink(dest, () => {}); reject(err); });
    };
    req(url);
  });
}

function download(filename) {
  return new Promise(async (resolve, reject) => {
    const dest = path.join(MODELS_DIR, filename);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 100) {
      console.log(`  ✓ ${filename} (already exists)`);
      return resolve();
    }
    try {
      await get(`${BASE_URL}/${filename}`, dest);
      const size = fs.statSync(dest).size;
      console.log(`  ✓ ${filename} (${(size/1024).toFixed(1)} KB)`);
      resolve();
    } catch(e) {
      reject(e);
    }
  });
}

(async () => {
  console.log('\n📦 Downloading face detection models...\n');
  try {
    for (const f of FILES) await download(f);
    console.log('\n✅ Done! Models saved to src/models/');
    console.log('   Now run: npm start\n');
  } catch(e) {
    console.error('\n❌ Failed:', e.message);
    console.log('   Make sure you have internet access and try again.\n');
  }
})();
