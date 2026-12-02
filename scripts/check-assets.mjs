// Check the shipped assets against performance.budgets.mjs: file sizes by
// asset class, markup rules over the built pages, and files that nothing
// references. Run after `npm run build`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assets } from '../performance.budgets.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) {
	console.error('check-assets: dist/ is missing. Run `npm run build` first.');
	process.exit(2);
}

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const KiB = file => fs.statSync(file).size / 1024;
const publicRoot = path.join(root, 'public');
const shipped = walk(publicRoot).map(file => path.relative(publicRoot, file)).filter(name => !assets.onDemand.test(name));
const failed = [];

// Size budgets. Each file falls into the first class that matches it.
console.log('check-assets (per file; target/gate in performance.budgets.mjs)');
const owned = shipped.filter(name => !path.basename(name).startsWith('.'));
for (const item of assets.classes) {
	const files = owned.filter(name => item.match.test(name) && assets.classes.find(candidate => candidate.match.test(name)) === item);
	if (!files.length) continue;
	let largest = files[0];
	for (const name of files) if (KiB(path.join(publicRoot, name)) > KiB(path.join(publicRoot, largest))) largest = name;
	const size = KiB(path.join(publicRoot, largest));
	const ok = size <= item.gate;
	if (!ok) failed.push(`${item.label} ${largest} is ${size.toFixed(1)} KiB, over the ${item.gate} KiB gate`);
	console.log(`  ${item.label.padEnd(18)} ${String(files.length).padStart(3)} file(s)  largest ${size.toFixed(1).padStart(6)} / ${item.gate} KiB${ok ? '' : ' !'}   ${largest}${item.note ? `  (${item.note})` : ''}`);
}

// Finder and editor metadata never ships.
const dotfiles = shipped.filter(name => path.basename(name).startsWith('.'));
if (dotfiles.length) failed.push(`metadata files under public/: ${dotfiles.join(', ')}`);

// Markup rules keep layout stable and the first screen's requests in order.
const pages = walk(dist).filter(file => /(?:^|\/)(?:index|404)\.html$/.test(file));
const markup = [];
for (const file of pages) {
	const html = fs.readFileSync(file, 'utf8');
	const page = path.relative(dist, file);
	for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
		if ((/\swidth=/.test(tag) && /\sheight=/.test(tag)) || assets.unsizedImages.some(name => tag.includes(name))) continue;
		markup.push(`${page}: <img> without width and height: ${tag.slice(0, 80)}`);
	}
	const high = (html.match(/\bfetchpriority="high"/g) || []).length;
	if (high > assets.html.maxFetchPriorityHigh) markup.push(`${page}: ${high} resources claim fetchpriority="high"; at most ${assets.html.maxFetchPriorityHigh} may`);
	const preloads = (html.match(/<link\b[^>]*\brel="preload"/g) || []).length;
	if (preloads > assets.html.maxPreloads) markup.push(`${page}: ${preloads} preloads; at most ${assets.html.maxPreloads} are allowed`);
}
failed.push(...markup);
console.log(`  markup              ${pages.length} page(s): image sizes, fetchpriority, preloads${markup.length ? ' (!)' : ''}`);

// Files that no built page, script or stylesheet names. On-demand families are
// excluded above; what is left here is a candidate for deletion.
const text = walk(dist).filter(file => /\.(?:html|js|css|json|svg|webmanifest|txt|xml)$/.test(file)).map(file => fs.readFileSync(file, 'utf8')).join('\n');
const unreferenced = shipped.filter(name => !text.includes(`/${name}`) && !text.includes(encodeURI(`/${name}`)));
if (unreferenced.length) {
	console.log(`  unreferenced       ${unreferenced.length} file(s) ship but nothing names them (review):`);
	for (const name of unreferenced) console.log(`    ${name} (${KiB(path.join(publicRoot, name)).toFixed(1)} KiB)`);
}

if (failed.length) {
	console.error(`\ncheck-assets: FAIL\n  ${failed.join('\n  ')}`);
	process.exit(1);
}
console.log('check-assets: pass');
