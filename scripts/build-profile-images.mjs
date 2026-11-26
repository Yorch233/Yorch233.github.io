import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const source = new URL('../public/profile/about-reference-portrait.webp', import.meta.url);

for (const width of [384, 768]) {
	const output = new URL(`../public/profile/about-reference-portrait-${width}.webp`, import.meta.url);
	await sharp(fileURLToPath(source)).resize({ width, withoutEnlargement: true }).webp({ quality: 90 }).toFile(fileURLToPath(output));
}
