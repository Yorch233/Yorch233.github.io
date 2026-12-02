// Check the production build against the bundle budgets in
// performance.budgets.mjs: what the first screen of each page downloads and
// which CSS properties keyframes animate. Run after `npm run build`.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { bundle } from '../performance.budgets.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (!fs.existsSync(path.join(dist, 'index.html'))) {
	console.error('check-bundle: dist/ is missing. Run `npm run build` first.');
	process.exit(2);
}

const gzipKiB = data => zlib.gzipSync(data, { level: 9 }).length / 1024;
const read = name => fs.readFileSync(path.join(dist, name));

// Static imports of a built chunk, relative to its own folder.
const importsOf = name => [...read(`_astro/${name}`).toString('utf8').matchAll(/(?:import|from)\s*["']\.\/([^"']+)["']/g)].map(match => match[1]);
const closure = (name, seen = new Set()) => {
	if (seen.has(name)) return seen;
	seen.add(name);
	importsOf(name).forEach(imported => closure(imported, seen));
	return seen;
};

// What the first screen downloads: linked stylesheets, module scripts and
// module preloads in the HTML, the chunks of client:load islands with their
// static imports, and executable inline scripts. Islands that wait for the
// viewport or for idle time are not first-screen code.
function firstScreen(file) {
	const html = read(file).toString('utf8');
	const scripts = new Set();
	const styles = new Set();
	for (const [, rel, href] of html.matchAll(/<link\b[^>]*?\brel="([^"]+)"[^>]*?\bhref="(\/_astro\/[^"]+)"/g)) {
		if (rel.includes('stylesheet')) styles.add(href);
		else if (rel.includes('modulepreload')) scripts.add(href);
	}
	for (const [, src] of html.matchAll(/<script\b[^>]*?\bsrc="(\/_astro\/[^"]+)"/g)) scripts.add(src);
	for (const [tag] of html.matchAll(/<astro-island\b[^>]*>/g)) {
		if (!/\bclient="load"/.test(tag)) continue;
		for (const [, url] of tag.matchAll(/\b(?:component-url|renderer-url)="([^"]+)"/g)) scripts.add(url);
	}
	const chunks = new Set([...scripts].map(url => url.replace('/_astro/', '')));
	for (const name of [...chunks]) closure(name).forEach(imported => chunks.add(imported));
	const inline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
		.filter(([, attrs]) => !/\bsrc=|\btype="application\/json"/.test(attrs))
		.map(match => match[2])
		.join('\n');
	return { chunks: [...chunks], styles: [...styles], inline };
}

const failed = [];
const verdict = (label, value, budget, unit) => {
	const ok = value <= budget.gate;
	if (!ok) failed.push(`${label} ${value.toFixed(1)} ${unit} exceeds the ${budget.gate} ${unit} gate`);
	return `${Number.isInteger(value) ? value : value.toFixed(1)}/${budget.gate}${ok ? '' : ' !'}`;
};

console.log('check-bundle (gzip; target/gate in performance.budgets.mjs)');
for (const [id, group] of Object.entries(bundle.groups)) {
	const sizes = { js: 0, css: 0, html: 0 };
	let heaviest = '';
	for (const file of group.files) {
		const screen = firstScreen(file);
		const js = screen.chunks.reduce((sum, name) => sum + gzipKiB(read(`_astro/${name}`)), 0) + gzipKiB(screen.inline);
		const css = screen.styles.reduce((sum, url) => sum + gzipKiB(read(url.slice(1))), 0);
		const html = gzipKiB(read(file));
		if (js + css + html > sizes.js + sizes.css + sizes.html) heaviest = file;
		sizes.js = Math.max(sizes.js, js);
		sizes.css = Math.max(sizes.css, css);
		sizes.html = Math.max(sizes.html, html);
	}
	console.log(`  ${id.padEnd(10)} heaviest ${heaviest.padEnd(22)} JS ${verdict(`${id} JS`, sizes.js, group.js, 'KiB').padStart(11)}   CSS ${verdict(`${id} CSS`, sizes.css, group.css, 'KiB').padStart(11)}   HTML ${verdict(`${id} HTML`, sizes.html, group.html, 'KiB').padStart(11)}   (targets ${group.js.target} / ${group.css.target} / ${group.html.target} KiB)`);
}

// Keyframes: an animation that never ends must only move or fade its layer.
const reserved = new Set(['none', 'forwards', 'backwards', 'both', 'infinite', 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end', 'normal', 'running', 'paused', 'alternate', 'reverse', 'alternate-reverse', 'initial', 'inherit', 'revert', 'unset']);
const tokens = value => value.match(/cubic-bezier\([^)]*\)|steps\([^)]*\)|[^\s,]+/g) ?? [];
const isTime = token => /^\d*\.?\d+m?s$/.test(token);
const nameOf = item => tokens(item).find(token => !reserved.has(token) && !isTime(token) && !token.includes('('));
const infinite = new Set();
const keyframes = new Map();
for (const file of fs.readdirSync(path.join(dist, '_astro')).filter(name => name.endsWith('.css'))) {
	const css = read(`_astro/${file}`).toString('utf8');
	for (const [, name, body] of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
		keyframes.set(name, new Set([...body.matchAll(/(?:^|[;{])\s*([a-z-]+)\s*:/g)].map(match => match[1])));
	}
	for (const [, list] of css.matchAll(/(?:^|[;{])\s*animation\s*:\s*([^;}]+)/g)) {
		list.split(/,(?![^(]*\))/).forEach(item => { if (nameOf(item) && /\binfinite\b/.test(item)) infinite.add(nameOf(item)); });
	}
	for (const [, declarations] of css.matchAll(/\{([^{}]*)\}/g)) {
		if (!/animation-iteration-count\s*:\s*[^;}]*\binfinite\b/.test(declarations)) continue;
		for (const [, list] of declarations.matchAll(/(?:^|;)\s*animation-name\s*:\s*([^;}]+)/g)) list.split(',').forEach(name => infinite.add(name.trim()));
	}
}
const isCompositor = name => [...keyframes.get(name)].every(property => bundle.animation.compositor.includes(property));
const infiniteOffenders = [...infinite].filter(name => keyframes.has(name) && !isCompositor(name));
const finiteOffenders = [...keyframes].filter(([name]) => !infinite.has(name) && !isCompositor(name)).map(([name]) => name);
console.log(`  keyframes  ${keyframes.size} total, ${infinite.size} continuous; continuous off the compositor ${verdict('continuous keyframes', infiniteOffenders.length, bundle.animation.infiniteNonCompositor, '')}; finite keyframes animating layout or paint ${verdict('finite keyframes', finiteOffenders.length, bundle.animation.finiteNonCompositor, '')}`);
if (infiniteOffenders.length) console.log(`    continuous: ${infiniteOffenders.map(name => `${name} (${[...keyframes.get(name)].join(', ')})`).join('; ')}`);
if (finiteOffenders.length) console.log(`    finite: ${finiteOffenders.map(name => `${name} (${[...keyframes.get(name)].join(', ')})`).join('; ')}`);

if (failed.length) {
	console.error(`\ncheck-bundle: FAIL\n  ${failed.join('\n  ')}`);
	process.exit(1);
}
console.log('check-bundle: pass');
