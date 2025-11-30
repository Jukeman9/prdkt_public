import sharp from 'sharp';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const publicDir = join(__dirname, '..', 'public');
const iconSvgPath = join(publicDir, 'icon.svg');
const ogSvgPath = join(publicDir, 'og-image.svg');

// Read the SVG files
const iconSvgBuffer = readFileSync(iconSvgPath);
const ogSvgBuffer = readFileSync(ogSvgPath);

// Generate app icons
await sharp(iconSvgBuffer)
  .resize(192, 192)
  .png()
  .toFile(join(publicDir, 'icon-192.png'));

console.log('✓ Generated icon-192.png');

await sharp(iconSvgBuffer)
  .resize(512, 512)
  .png()
  .toFile(join(publicDir, 'icon-512.png'));

console.log('✓ Generated icon-512.png');

// Generate Open Graph image (1200x630 - standard for social media)
await sharp(ogSvgBuffer)
  .resize(1200, 630)
  .png()
  .toFile(join(publicDir, 'og-image.png'));

console.log('✓ Generated og-image.png (1200x630)');

// Generate Twitter Card image (same as OG)
await sharp(ogSvgBuffer)
  .resize(1200, 630)
  .png()
  .toFile(join(publicDir, 'twitter-image.png'));

console.log('✓ Generated twitter-image.png (1200x630)');

console.log('\n✨ All icons and social media images generated successfully!');
