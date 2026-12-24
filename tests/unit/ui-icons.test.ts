import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { iconFiles } from '../../scripts/build-ui-icons.mjs';
import { uiIconArtwork } from '@/lib/ui-icon-artwork.js';
import { uiIconCatalog } from '@/lib/ui-icon-catalog.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const artwork = Object.entries(uiIconArtwork as Record<string, { line: string; filled: string }>);
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
	.flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);

// Glyphs with a single meaning, which a second tone would only blur.
const oneTone = ['close', 'plus', 'minus', 'play', 'pause', 'replay', 'refresh', 'menu'];

test('every icon in the catalog has a drawing, and every drawing a name', () => {
	const ids = uiIconCatalog.map(item => item.id);
	expect(new Set(ids).size).toBe(ids.length);
	expect(artwork.map(([id]) => id).sort()).toEqual([...ids].sort());
});

test('outlines share one stroke width', () => {
	// The arXiv mark keeps the proportions of the official one.
	const odd = artwork.filter(([id]) => id !== 'arxiv-logo').flatMap(([id, { line }]) => [...line.matchAll(/stroke-width="([^"]+)"/g)]
		.filter(([, width]) => width !== '1.7').map(([, width]) => `${id}: ${width}`));
	expect(odd).toEqual([]);
});

test('both states stay flat: no transparency, gradients, masks or IDs', () => {
	const odd = artwork.filter(([, { line, filled }]) => /opacity|gradient|<mask|clip-path|filter|url\(|\sid=/i.test(line + filled)).map(([id]) => id);
	expect(odd).toEqual([]);
});

test('the filled state has a second tone unless the glyph has a single meaning', () => {
	const plain = artwork.filter(([, { filled }]) => !filled.includes('data-icon-tone="secondary"')).map(([id]) => id);
	expect(plain.sort()).toEqual([...oneTone].sort());
});

test('the generated files match the drawings', () => {
	const stale = [...iconFiles()].filter(([file, text]) => {
		try { return readFileSync(join(root, file), 'utf8') !== text; } catch { return true; }
	}).map(([file]) => file);
	expect(stale, 'run npm run icons:build').toEqual([]);
});

test('interface icons come from the family', () => {
	// Illustrations and chart marks draw their own shapes; so do the two components.
	const illustrations = [
		'src/components/ui/IconGlyph.jsx', 'src/components/ui/UiIcon.astro',
		'src/features/demo/components/CoFResults.jsx',
		'src/features/home/components/AwardTitles.jsx', 'src/features/home/components/ScholarshipMark.jsx',
		'src/features/yo/components/YoCloud.jsx', 'src/features/yo/yo-logo.js'
	];
	const drawing = walk(join(root, 'src')).filter(file => /\.(?:jsx?|tsx?|astro)$/.test(file))
		.filter(file => readFileSync(file, 'utf8').includes('<svg')).map(file => relative(root, file));
	expect(drawing.sort()).toEqual(illustrations.sort());
});
