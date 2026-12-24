import { uiBrandArtwork } from './ui-brand-artwork.js';

// Original 24px SVG drawings. Each icon is a pair: `line` is the quiet state,
// `filled` the selected one. tests/unit/ui-icons.test.ts checks these rules.
//
// 1. Outlines use one stroke width, 1.7, with round caps and joins.
// 2. In the filled state the main tone carries the silhouette and the meaning.
//    The pale tone only adds inner planes, layers behind and faded parts, so an
//    icon still reads where pale blue sits on a pale blue control.
// 3. Two flat tones: no opacity, gradients, masks or SVG IDs.
// 4. Glyphs with a single meaning (close, plus, play) stay one tone when filled.
const pale = 'var(--ui-icon-secondary)';
const primary = 'fill="currentColor"';
const secondary = `fill="${pale}" data-icon-tone="secondary"`;
// Details inside an outline that are too small to be drawn as a ring.
const solid = 'fill="currentColor" stroke="none"';
const path = d => `<path d="${d}"/>`;
const p = d => `<path ${primary} d="${d}"/>`;
const s = d => `<path ${secondary} d="${d}"/>`;
const rect = (x, y, w, h, r = 1.3, tone = primary) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${tone && ' ' + tone}/>`;
const circle = (x, y, r, tone = primary) => `<circle cx="${x}" cy="${y}" r="${r}"${tone && ' ' + tone}/>`;
const outline = body => `<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
const stroke = (d, tone = 'currentColor', width = 1.8) => `<path fill="none" stroke="${tone}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${tone === pale ? ' data-icon-tone="secondary"' : ''} d="${d}"/>`;
const pair = (line, filled) => ({ line: outline(line), filled });
const rotate = (body, angle) => `<g transform="rotate(${angle} 12 12)">${body}</g>`;
const turned = (icon, angle) => ({ line: rotate(icon.line, angle), filled: rotate(icon.filled, angle) });

// One bold weight keeps arrows and crosses a single set. An arrow's head is the
// meaning, so the head takes the main tone and the shaft the pale one.
const bold = 2.6;
const plainGlyph = d => pair(path(d), stroke(d, 'currentColor', bold));
const arrowGlyph = (shaft, head) => pair(path(shaft + head), stroke(shaft, pale, bold) + stroke(head, 'currentColor', bold));
const arrowRight = arrowGlyph('M4.5 12h15', 'M13 5.5l6.5 6.5-6.5 6.5');

const pageLine = path('M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM14 3v6h6');
const pageFill = p('M14 2.5H6a2.5 2.5 0 0 0-2.5 2.5v14A2.5 2.5 0 0 0 6 21.5h12a2.5 2.5 0 0 0 2.5-2.5V9Z') + s('M14 2.5V7a2 2 0 0 0 2 2h4.5Z');
const plotAxis = 'M3.5 3v17.5H21.5';
const cloudLine = 'M6.3 20a4.3 4.3 0 0 1-.4-8.6 6 6 0 0 1 11.8-.2A4.4 4.4 0 0 1 18 20Z';
const moonLine = 'M20.5 15a9 9 0 1 1-11-12.1 9.7 9.7 0 0 0 11 12.1Z';
const moonFill = p('M20.8 14.6A9.5 9.5 0 1 1 10.2 2.5a9.4 9.4 0 0 0 10.6 12.1Z') + s('M10.2 2.5a9.4 9.4 0 0 0 10.6 12.1 7 7 0 0 1-10.6-12.1Z');
const sunRays = 'M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4';
const speakerLine = 'M3.5 9H7l6-5v16l-6-5H3.5Z';
const speakerFill = p('M3.5 9H7l5.2-4.4a.8.8 0 0 1 1.3.6v13.6a.8.8 0 0 1-1.3.6L7 15H3.5A1.5 1.5 0 0 1 2 13.5v-3A1.5 1.5 0 0 1 3.5 9Z');

// Sky scenes for the background picker: each hangs above one horizon, which
// keeps them apart from the plain sun and moon of the theme switch.
const skyHorizon = 'M3.5 19.5h17';
const skyGround = rect(5, 20.7, 14, 1.4, .7, secondary);
const skyHalfSun = 'M7 19.5a5 5 0 0 1 10 0';
const skyRiseRays = 'M4.8 13.8l1.4 1.1M19.2 13.8l-1.4 1.1';
const skyDayRays = 'M12 2v1.7M7.2 4 6 2.8M16.8 4 18 2.8M4.8 9H3M19.2 9H21M7.2 14 6 15.2M16.8 14 18 15.2';
const skyStar = 'm19 3 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z';
const skyMoon = body => `<g transform="translate(4.1 3.2) scale(.62)">${body}</g>`;

// Brand marks keep their official solid shape in both states; the selected
// state adds a pale disc. The inset matches the optical margin of the family.
const brandInset = body => `<g transform="translate(2 2) scale(.833333)">${body}</g>`;
const wideInset = body => `<g transform="translate(1 1) scale(.916667)">${body}</g>`;
const brand = (mark, disc = [12, 12.15, 11.8]) => ({ line: brandInset(mark), filled: brandInset(circle(...disc, secondary) + mark) });
const { modelscope } = uiBrandArtwork;

// Mr. Yo keeps what still shows at 16px: the cloud, round glasses and bow tie.
const yoCloud = 'M6 17.8a4 4 0 0 1-1-7.9A4.4 4.4 0 0 1 8.6 6.4a4.6 4.6 0 0 1 8.1 1 4 4 0 0 1 2.9 3.4A3.7 3.7 0 0 1 18 17.8Z';
const yoFace = path(yoCloud) + circle(8.9, 12.2, 2.3, '') + circle(15.1, 12.2, 2.3, '') + path('M11.2 12h1.6') +
 `<path ${solid} d="m12 20.9-3 1.6a.5.5 0 0 1-.8-.5v-3.6h7.6V22a.5.5 0 0 1-.8.5Z"/>`;

// Research marks are pixel tiles, solid in both states: outlined tiles would
// close up at the text size they are shown at.
const tiles = (cells, size, r, tone = primary) => cells.map(([x, y]) => rect(x, y, size, size, r, tone)).join('');
const noiseTiles = [[7, 4], [1.5, 10], [1.5, 16], [7, 16], [12.5, 16]];
const signalTiles = [[12.5, 4], [18, 4], [7, 10], [18, 10]];
const tokenTiles = tiles([[2.5, 2.5], [13.5, 2.5], [2.5, 13.5]], 8, 2);
const maskedToken = tone => `<path fill-rule="evenodd" ${tone} d="M15.5 13.5h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Zm1 3v2h2v-2h-2Z"/>`;

export const uiIconArtwork = {
 // Destinations
 home: pair(path('M3 10.4 12 3.2l9 7.2M5 8.8V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.8M9.7 20v-4.5a1 1 0 0 1 1-1h2.6a1 1 0 0 1 1 1V20'),
  p('M11 3a1.6 1.6 0 0 1 2 0l8.2 6.5a1.3 1.3 0 0 1-.8 2.3h-.8V19a2 2 0 0 1-2 2H6.4a2 2 0 0 1-2-2v-7.2h-.8a1.3 1.3 0 0 1-.8-2.3Z') + s('M9.4 21v-4.9a1.6 1.6 0 0 1 1.6-1.6h2a1.6 1.6 0 0 1 1.6 1.6V21Z')),
 user: pair(circle(12, 7.1, 3.5, '') + path('M4.5 20a7.5 7.5 0 0 1 15 0Z'),
  circle(12, 7, 4.1) + s('M4.5 20a7.5 7.5 0 0 1 15 0Z') + stroke('M4.5 20a7.5 7.5 0 0 1 15 0Z')),
 file: pair(pageLine + path('M8 12h8M8 16h6'), pageFill + stroke('M8 12h8M8 16h6', pale)),
 publication: pair(path('M5 18V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12H7.5a2.5 2.5 0 1 0 0 5H19M8.5 7.5h7M8.5 11h7'),
  s('M7.5 16.5H20v5H7.5a2.5 2.5 0 0 1 0-5Z') + p('M5 18V5a2.5 2.5 0 0 1 2.5-2.5H17A2.5 2.5 0 0 1 19.5 5v12H7.5A2.5 2.5 0 0 0 5 19Z') + stroke('M8.5 7.5h7M8.5 11h7M7.5 20h10', pale)),
 news: pair(path('M6.2 4H19a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8h3.2ZM6.2 8v10M9.7 8h4v4h-4ZM16.6 8.4h1M16.6 11.6h1M9.7 16h7.9'),
  rect(6.7, 3.2, 15.1, 17.6, 2.5) + p('M5 7.6v13.2A2.8 2.8 0 0 1 2.2 18V8.6a1 1 0 0 1 1-1Z') + rect(9.6, 7, 4.6, 5.2, 1, secondary) + stroke('M16.9 7.9h1.8M16.9 11.3h1.8M10.5 16.3h8.2', pale)),
 announcement: pair(path('M4 12c3-1.2 5.5-4 7-7M4 16c3-1 6.6-.4 10 1M4 12a2.1 2.1 0 0 0 0 4M6.5 16l2 5h1l-1.4-5.3M17 6l3-3M18 10h4M18 14l4 1.5M17 18l2 3') + '<ellipse cx="12.5" cy="11" rx="2.5" ry="6.3" transform="rotate(-18 12.5 11)"/>',
  p('M6 15.2 7.9 21.3a1 1 0 0 0 1.4.5l.5-.3-1.5-6.3Z') + p('M3.8 11.9C6.6 10.8 9 8 10.5 5.4c.6-1.1 1.4-1.2 2.3-.3 2.2 2.2 3.8 7.6 2.6 10.8-.4 1.2-1.1 1.6-2.3 1.1-3.2-1.4-6.2-1.9-8.8-1.3-2.3.6-2.9-2.8-.5-3.8Z') +
  `<ellipse cx="12.7" cy="10.9" rx="1.3" ry="4.3" transform="rotate(-18 12.7 10.9)" ${secondary}/>` + stroke('M17.3 6l2.7-2.7M18.3 10.1h3.7M18.2 14l3.5 1.3M17.2 17.7l1.8 2.7', pale, 2)),
 trophy: pair(path('M6 3.5h12V8a6 6 0 0 1-12 0ZM6 5.5H3.5v1.8a4 4 0 0 0 3.4 4M18 5.5h2.5v1.8a4 4 0 0 1-3.4 4M12 14v4M8 21v-.8a2.2 2.2 0 0 1 2.2-2.2h3.6a2.2 2.2 0 0 1 2.2 2.2v.8Z'),
  stroke('M6 5.5H3.5v1.8a4 4 0 0 0 3.4 4M18 5.5h2.5v1.8a4 4 0 0 1-3.4 4') + p('M6 3.3a.8.8 0 0 1 .8-.8h10.4a.8.8 0 0 1 .8.8V8a6 6 0 0 1-12 0Z') + rect(10.8, 13, 2.4, 6, .8) + p('M10 17.6h4a2.6 2.6 0 0 1 2.6 2.6v.7a.6.6 0 0 1-.6.6H8a.6.6 0 0 1-.6-.6v-.7a2.6 2.6 0 0 1 2.6-2.6Z') + s('m12 4.3 1 2.05 2.25.33-1.63 1.58.39 2.24L12 9.44 9.99 10.5l.39-2.24-1.63-1.58L11 6.35Z')),
 cap: pair(path('m2 8 10-5 10 5-10 5ZM6 10v6a10 10 0 0 0 12 0v-6M21 9v8M21 17l-1 3h2Z'),
  p('M6 10.6 12 13.8l6-3.2V16a10 10 0 0 1-12 0Z') + s('M6 10.6 12 13.8l6-3.2v2.2L12 16l-6-3.2Z') + p('m2 7.5 9.4-4.7a1.3 1.3 0 0 1 1.2 0L22 7.5 12 12.8Z') + stroke('M21 8v9') + circle(21, 18, 1.4)),
 mail: pair('<rect x="2.8" y="5" width="18.4" height="14" rx="2.3"/>' + path('m3.6 6.5 7.2 5.6a2 2 0 0 0 2.4 0l7.2-5.6'),
  rect(2.5, 4.5, 19, 15, 2.4) + s('M4.9 4.5h14.2a2.4 2.4 0 0 1 2.3 1.7l-8.2 6.5a2 2 0 0 1-2.4 0L2.6 6.2a2.4 2.4 0 0 1 2.3-1.7Z')),
 cv: pair('<rect x="2.8" y="5" width="18.4" height="14" rx="2.3"/>' + circle(8, 9.8, 1.7, '') + path('M5.3 15.5a2.7 2.7 0 0 1 5.4 0ZM14 9.5h4M14 14.5h4'),
  rect(2.5, 4.5, 19, 15, 2.4) + circle(8, 9.3, 2, secondary) + s('M4.7 15.5a3.3 3.3 0 0 1 6.6 0 .5.5 0 0 1-.5.5H5.2a.5.5 0 0 1-.5-.5Z') + stroke('M14 9.5h4M14 14.5h4', pale)),

 // People, places and research
 people: pair(circle(8, 7, 3.2, '') + circle(17, 9, 2.6, '') + path('M2 20a6 6 0 0 1 12 0ZM14 15a5 5 0 0 1 8 4v1h-6'),
  circle(17, 9, 2.9, secondary) + s('M13 16a5 5 0 0 1 9 3v1H13Z') + circle(8, 7, 3.5) + p('M1.7 19.7a6.3 6.3 0 0 1 12.6 0V21H1.7Z')),
 pin: pair(path('M18.5 9.5C18.5 14 12 19 12 19S5.5 14 5.5 9.5a6.5 6.5 0 0 1 13 0Z') + circle(12, 9.3, 2.1, '') + path('M7 18c-3 1-3 3 5 3s8-2 5-3'),
  `<ellipse cx="12" cy="20" rx="6.5" ry="1.7" ${secondary}/>` + p('M19 9.4c0 4.7-7 10-7 10s-7-5.3-7-10a7 7 0 0 1 14 0Z') + circle(12, 9, 2.4, secondary)),
 cube: pair(path('m12 2.8 9 5.1v8.2l-9 5.1-9-5.1V7.9ZM3 7.9l9 5.2 9-5.2M12 13.1v8.1'),
  s('m12 2.8 9 5.1-9 5.2-9-5.2Z') + p('m3 9.3 8.2 4.8v7.1L3 16.5Z') + p('m12.8 14.1 8.2-4.8v7.2l-8.2 4.7Z')),
 nodes: pair(path('m10.7 7.3-4.2 8.2M13.3 7.3l4.2 8.2M8 18h8') + circle(12, 4.8, 2.8, '') + circle(5.2, 18, 2.8, '') + circle(18.8, 18, 2.8, ''),
  stroke('m10.7 7.3-4.2 8.2M13.3 7.3l4.2 8.2M8 18h8', pale, 2.2) + circle(12, 4.8, 3.3) + circle(5.2, 18, 3.3) + circle(18.8, 18, 3.3)),
 layers: pair(path('m12 3 10 5-10 5L2 8ZM3.5 12l8.5 4.3 8.5-4.3M3.5 16l8.5 4.3 8.5-4.3'),
  s('m3 15.5 9 4.5 9-4.5 1.5 1.8L12 22 1.5 17.3Z') + s('m3 10.5 9 4.5 9-4.5 1.5 1.8L12 17 1.5 12.3Z') + p('m12 2 10.5 5.3L12 12.5 1.5 7.3Z')),
 dataset: pair('<ellipse cx="12" cy="5.5" rx="7.5" ry="2.7"/>' + path('M4.5 5.5v13c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7v-13M4.5 12c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7'),
  p('M4 5.5h16v13c0 1.9-3.6 3.2-8 3.2s-8-1.3-8-3.2Z') + `<ellipse cx="12" cy="5.5" rx="8" ry="3.2" ${secondary}/>` + stroke('M4.5 12.3c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7', pale, 1.7)),
 'diffusion-models': { line: tiles([...noiseTiles, ...signalTiles], 4, 1), filled: tiles(noiseTiles, 4, 1, secondary) + tiles(signalTiles, 4, 1) },
 'masked-diffusion': { line: tokenTiles + maskedToken(primary), filled: tokenTiles + maskedToken(secondary) },
 'neural-codec': pair(rect(5, 5, 14, 14, 3, '') + path('M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3M9 11v2M12 9v6M15 11v2'),
  rect(4.5, 4.5, 15, 15, 3.2) + stroke('M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3') + stroke('M9 11v2M12 9v6M15 11v2', pale)),

 // Actions
 external: pair(path('M14.5 3.5h6v6M20.5 3.5 12 12M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4'),
  rect(3, 5, 15.5, 15.5, 2.6, secondary) + stroke('M14.5 3.5h6v6M20.5 3.5 11 13', 'currentColor', bold)),
 terminal: pair(rect(3, 4, 18, 16, 2.5, '') + path('m7 9 3 3-3 3M13 15h4'),
  rect(2.5, 3.5, 19, 17, 2.6) + stroke('m7 9 3 3-3 3M13 15h4', pale, 2)),
 quotes: pair(path('M4 6h6v6c0 4-2 6-5 7v-3c1.5-.7 2-1.7 2-3H4ZM14 6h6v6c0 4-2 6-5 7v-3c1.5-.7 2-1.7 2-3h-3Z'),
  p('M4.5 5.5h5a1 1 0 0 1 1 1V12c0 4.2-2.1 6.4-5.3 7.5a.5.5 0 0 1-.7-.5v-2.7c0-.3.2-.5.4-.6 1.2-.6 1.6-1.4 1.6-2.7h-2a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z') + s('M14.5 5.5h5a1 1 0 0 1 1 1V12c0 4.2-2.1 6.4-5.3 7.5a.5.5 0 0 1-.7-.5v-2.7c0-.3.2-.5.4-.6 1.2-.6 1.6-1.4 1.6-2.7h-2a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z')),
 code: pair(path('M7.5 6.5 2.5 12l5 5.5M16.5 6.5l5 5.5-5 5.5M13.6 4.5l-3.2 15'),
  stroke('M13.6 4.5l-3.2 15', pale, 2.2) + stroke('M7.5 6.5 2.5 12l5 5.5M16.5 6.5l5 5.5-5 5.5', 'currentColor', bold)),
 copy: pair(path('M9 6V4a2 2 0 0 1 2-2h7l3 3v11a2 2 0 0 1-2 2h-1M14 7H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V11ZM14 7v4h4M7 14h7M7 18h5'),
  s('M9 6V4a2 2 0 0 1 2-2h7l3 3v11a2 2 0 0 1-2 2H9Z') + p('M14 7H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V11Z') + s('M14 7v4h4Z') + stroke('M7 14h7M7 18h5', pale)),
 download: pair(path('M12 2v12M7 9l5 5 5-5M6 16a2.5 2.5 0 0 0 0 5h12a2.5 2.5 0 0 0 0-5h-1l-5 2.5L7 16Z'),
  s('M6 16a2.5 2.5 0 0 0 0 5h12a2.5 2.5 0 0 0 0-5h-1l-5 2.5L7 16Z') + p('M10.5 2.5a1.5 1.5 0 0 1 3 0V10H17l-5 5.5L7 10h3.5Z')),
 check: pair(circle(12, 12, 9, '') + path('m7.5 12.2 3 3 6-6'),
  circle(12, 12, 9.5) + stroke('m7.5 12.2 3 3 6-6', pale, bold)),
 alert: pair(path('M10.3 4.3 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0ZM12 9.5v3.8') + `<circle cx="12" cy="16.5" r="1.1" ${solid}/>`,
  p('M9.6 3.8 2.2 16.6A2.8 2.8 0 0 0 4.6 20.8h14.8a2.8 2.8 0 0 0 2.4-4.2L14.4 3.8a2.8 2.8 0 0 0-4.8 0Z') + stroke('M12 9.2v4', pale, 2.2) + circle(12, 16.7, 1.3, secondary)),
 'help-circle': pair(circle(12, 12, 9.2, '') + path('M9.3 9.3a2.8 2.8 0 1 1 4.6 2.2c-1.2.7-1.9 1.2-1.9 2.2') + `<circle cx="12" cy="16.9" r="1.1" ${solid}/>`,
  circle(12, 12, 9.2, secondary) + outline(circle(12, 12, 9.2, '')) + stroke('M9.3 9.3a2.8 2.8 0 1 1 4.6 2.2c-1.2.7-1.9 1.2-1.9 2.2') + circle(12, 16.9, 1.2)),
 search: pair(circle(10.5, 10.5, 6.8, '') + path('m15.5 15.5 5 5'),
  circle(10.5, 10.5, 6.5, secondary) + `<circle cx="10.5" cy="10.5" r="6.8" fill="none" stroke="currentColor" stroke-width="2.2"/>` + stroke('m15.7 15.7 4.8 4.8', 'currentColor', 3)),
 settings: pair(path('M3 6h9M18 6h3M3 12h2M11 12h10M3 18h10M19 18h2') + circle(15, 6, 2.3, '') + circle(8, 12, 2.3, '') + circle(16, 18, 2.3, ''),
  stroke('M3 6h18M3 12h18M3 18h18', pale, 2.2) + circle(15, 6, 3) + circle(8, 12, 3) + circle(16, 18, 3)),
 menu: plainGlyph('M3.5 6h17M3.5 12h17M3.5 18h17'),
 grid: pair(rect(3.6, 3.6, 7.2, 7.2, 1.8, '') + rect(13.2, 3.6, 7.2, 7.2, 1.8, '') + rect(3.6, 13.2, 7.2, 7.2, 1.8, '') + circle(16.8, 16.8, 3.6, ''),
  rect(2.8, 2.8, 8.4, 8.4, 2.3) + rect(12.8, 2.8, 8.4, 8.4, 2.3) + rect(2.8, 12.8, 8.4, 8.4, 2.3) + circle(17, 17, 4.2, secondary)),
 close: plainGlyph('m5.8 5.8 12.4 12.4M18.2 5.8 5.8 18.2'),
 plus: plainGlyph('M12 5v14M5 12h14'),
 minus: plainGlyph('M5 12h14'),
 maximize: arrowGlyph('M20 4l-6 6M4 20l6-6', 'M14 4h6v6M4 14v6h6'),
 minimize: arrowGlyph('M20 4l-6 6M4 20l6-6', 'M14 4v6h6M4 14h6v6'),
 refresh: plainGlyph('M20 9.5a8.5 8.5 0 0 0-15.2-3L3.5 8.5M3.5 3.8v4.7h4.7M4 14.5a8.5 8.5 0 0 0 15.2 3l1.3-2M20.5 20.2v-4.7h-4.7'),
 loading: pair(path('M21 12a9 9 0 1 1-9-9'),
  `<path ${secondary} fill-rule="evenodd" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 3a7 7 0 1 1-7 7 7 7 0 0 1 7-7Z"/>` + p('M12 2a10 10 0 0 1 10 10h-3a7 7 0 0 0-7-7Z')),

 // Directions
 'arrow-right': arrowRight,
 'arrow-left': turned(arrowRight, 180),
 'arrow-up': turned(arrowRight, -90),
 'arrow-down': turned(arrowRight, 90),
 'arrow-up-right': arrowGlyph('M6.5 17.5l11-11', 'M8.5 6.5h9v9'),

 // Audio
 play: pair(path('M6 3.8v16.4L20 12Z'), p('M5.2 4.3a1.7 1.7 0 0 1 2.6-1.5l12.3 7.7a1.7 1.7 0 0 1 0 3L7.8 21.2a1.7 1.7 0 0 1-2.6-1.5Z')),
 pause: pair(rect(5, 3.5, 4.5, 17, 1.3, '') + rect(14.5, 3.5, 4.5, 17, 1.3, ''), rect(4.5, 3, 5.5, 18, 1.7) + rect(14, 3, 5.5, 18, 1.7)),
 replay: plainGlyph('M4 12.5a8 8 0 1 0 2.6-5.9L4 8.8M4 4v4.8h4.8'),
 audio: pair(path(speakerLine + 'M17 8a7 7 0 0 1 0 8M20 4a12 12 0 0 1 0 16'),
  speakerFill + stroke('M17 8a7 7 0 0 1 0 8M20 4a12 12 0 0 1 0 16', pale, 2.2)),
 'volume-low': pair(path(speakerLine + 'M18 8a7 7 0 0 1 0 8'), speakerFill + stroke('M18 8a7 7 0 0 1 0 8', pale, 2.2)),
 'volume-off': pair(path('M13 7V4L8.5 7.7M5 9H3.5v6H7l6 5v-7M3.5 3.5l17 17'),
  speakerFill + stroke('M4 3.5l16.5 16.5', pale, 5.2) + stroke('M4 3.5l16.5 16.5', 'currentColor', 2.2)),
 wave: pair(path('M3 10v4M7.5 7v10M12 4v16M16.5 7v10M21 10v4'),
  rect(1.5, 9, 3, 6, 1.5, secondary) + rect(6, 6, 3, 12, 1.5) + rect(10.5, 2.8, 3, 18.4, 1.5) + rect(15, 6, 3, 12, 1.5) + rect(19.5, 9, 3, 6, 1.5, secondary)),
 // Time runs right; frequency runs up, with three harmonic ridges.
 spectrogram: pair(path(plotAxis + 'M7 7l3-1.5h4L17 7h3.5M7 11.5 10 10h4l3 1.5h3.5M7 16l3-1.5h4L17 16h3.5'),
  rect(4, 3, 18, 17, 1.5, secondary) + stroke('M7 7l3-1.5h4L17 7h3M7 11.5 10 10h4l3 1.5h3M7 16l3-1.5h4L17 16h3', 'currentColor', 1.9) + stroke(plotAxis)),
 // One energy-versus-frequency slice, with resonant peaks instead of a trend line.
 spectrum: pair(path(plotAxis + 'M5.5 17C6.8 17 6.9 7.5 8.4 7.5S10 16 11.3 16 12.8 4.5 14.3 4.5 15.9 14 17.3 14 18.2 11 19.1 11 20.6 17 22 17'),
  s('M5.5 17C6.8 17 6.9 7.5 8.4 7.5S10 16 11.3 16 12.8 4.5 14.3 4.5 15.9 14 17.3 14 18.2 11 19.1 11 20.6 17 22 17v3.5H5.5Z') + stroke(plotAxis + 'M5.5 17C6.8 17 6.9 7.5 8.4 7.5S10 16 11.3 16 12.8 4.5 14.3 4.5 15.9 14 17.3 14 18.2 11 19.1 11 20.6 17 22 17')),
 denoising: pair([[3, 7.5], [6.5, 4.5], [6.5, 12], [3, 16.5], [6.5, 19.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" ${solid}/>`).join('') + path('M11 9v6M14.5 3.6v16.8M18 6v12M21.5 10v4'),
  [[3, 7.5], [6.5, 4.5], [6.5, 12], [3, 16.5], [6.5, 19.5]].map(([x, y]) => circle(x, y, 1.4, secondary)).join('') + rect(9.8, 8, 2.4, 8, 1.2) + rect(13.3, 2.8, 2.4, 18.4, 1.2) + rect(16.8, 5, 2.4, 14, 1.2) + rect(20.3, 9, 2.4, 6, 1.2)),
 dereverberation: pair(path('M2.5 10v4M6.5 6v12M10.5 3.6v16.8M14.5 8v8M18.5 6v12M22 9v6'),
  rect(1.3, 9, 2.4, 6, 1.2) + rect(5.3, 5, 2.4, 14, 1.2) + rect(9.3, 2.8, 2.4, 18.4, 1.2) + rect(13.3, 7, 2.4, 10, 1.2) + rect(17.3, 5, 2.4, 14, 1.2, secondary) + rect(20.9, 8, 2.4, 8, 1.2, secondary)),

 // Charts
 'bar-chart': pair(path('M2.5 21h19') + rect(4, 13, 3, 5, .6, '') + rect(10.5, 8, 3, 10, .6, '') + rect(17, 3, 3, 15, .6, ''),
  rect(3.5, 12.5, 4, 6.5, 1, secondary) + rect(10, 7.5, 4, 11.5, 1, secondary) + rect(16.5, 2.5, 4, 16.5, 1) + stroke('M2.5 21h19')),
 'line-chart': pair(path(plotAxis + 'M7.5 16c3 0 3-5.5 6-6.5s4-1.5 5.5-5') + [[7.5, 16], [13.3, 9.6], [19, 4.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" ${solid}/>`).join(''),
  s('M7.5 16c3 0 3-5.5 6-6.5s4-1.5 5.5-5V18.5H7.5Z') + stroke(plotAxis + 'M7.5 16c3 0 3-5.5 6-6.5s4-1.5 5.5-5') + circle(7.5, 16, 2.2) + circle(13.3, 9.6, 2.2) + circle(19, 4.5, 2.2)),
 'sampling-budget': pair(path('M4 12h5M15 12h5M3 9.5v5M21 9.5v5') + circle(12, 12, 3, ''),
  stroke('M3 12h18M3 9.5v5M21 9.5v5', pale, 2) + circle(12, 12, 3.8)),

 // Appearance
 sun: pair(circle(12, 12, 4.3, '') + path(sunRays), circle(12, 12, 4.3, secondary) + outline(circle(12, 12, 4.3, '')) + stroke(sunRays, 'currentColor', 2)),
 moon: pair(path(moonLine), moonFill),
 cloud: pair(path(cloudLine), s('M7.5 9a5.8 5.8 0 0 1 11.3-.9 4.3 4.3 0 0 1 1 8.4H8Z') + p(cloudLine)),
 sunrise: pair(path('M12 3v6M9.7 5.3 12 3l2.3 2.3' + skyRiseRays + skyHalfSun + skyHorizon),
  s(skyHalfSun + 'Z') + stroke('M12 3v6M9.7 5.3 12 3l2.3 2.3' + skyRiseRays + skyHalfSun + skyHorizon) + skyGround),
 sunset: pair(path('M12 3v6M9.7 6.7 12 9l2.3-2.3' + skyRiseRays + skyHalfSun + skyHorizon),
  s(skyHalfSun + 'Z') + stroke('M12 3v6M9.7 6.7 12 9l2.3-2.3' + skyRiseRays + skyHalfSun + skyHorizon) + skyGround),
 daytime: pair(circle(12, 9, 3.8, '') + path(skyDayRays + skyHorizon), circle(12, 9, 3.8, secondary) + outline(circle(12, 9, 3.8, '')) + stroke(skyDayRays + skyHorizon) + skyGround),
 night: pair(path('M17.3 12.6a5.6 5.6 0 1 1-6.9-7.5 6 6 0 0 0 6.9 7.5Z' + skyHorizon) + `<path ${solid} d="${skyStar}"/>`,
  skyMoon(moonFill) + p(skyStar) + stroke(skyHorizon) + skyGround),
 sparkle: pair('<g data-sparkle="large">' + path('M9 5c1 5 3 7 7 8-4 1-6 3-7 8-1-5-3-7-7-8 4-1 6-3 7-8Z') + '</g><g data-sparkle="small">' + path('M19 2c.5 2.5 1.5 3.5 4 4-2.5.5-3.5 1.5-4 4-.5-2.5-1.5-3.5-4-4 2.5-.5 3.5-1.5 4-4Z') + '</g>',
  '<g data-sparkle="large">' + p('M9 5c1 5 3 7 7 8-4 1-6 3-7 8-1-5-3-7-7-8 4-1 6-3 7-8Z') + '</g><g data-sparkle="small">' + s('M19 2c.5 2.5 1.5 3.5 4 4-2.5.5-3.5 1.5-4 4-.5-2.5-1.5-3.5-4-4 2.5-.5 3.5-1.5 4-4Z') + '</g>'),
 yo: pair(yoFace, s(yoCloud) + outline(yoFace)),
 hand: turned(pair(path('M15.1 11.6V5.8a1.7 1.7 0 0 0-3.4 0v4.8M11.7 10.9v-7a1.7 1.7 0 0 0-3.4 0v7M8.3 11.2V6.4a1.7 1.7 0 0 0-3.4 0v8.3M15.1 7.8a1.7 1.7 0 0 1 3.4 0v5.9a6.8 6.8 0 0 1-6.8 6.8h-1c-2.4 0-4-.9-5.2-2.1l-2.6-2.6a1.7 1.7 0 0 1 2.4-2.4l2.8 2.7'),
  outline(`<path ${primary} d="M4.9 13V6.4a1.7 1.7 0 0 1 3.4 0V3.9a1.7 1.7 0 0 1 3.4 0v1.9a1.7 1.7 0 0 1 3.4 0v2a1.7 1.7 0 0 1 3.4 0v5.9a6.8 6.8 0 0 1-6.8 6.8h-1c-2.4 0-4-.9-5.2-2.1l-2.6-2.6a1.7 1.7 0 0 1 2-2.8Z"/>`) + stroke('M8.3 5.9v5.3M11.7 5.8v4.8M15.1 7.8v3.8', pale, 1.3)), -12),

 // Documents and brands
 pdf: pair(pageLine + path('M8 18c2.3-1.3 4.5-5.2 4-6.8-.4-1.2-1.8-.7-1.6.7.3 2.2 2.5 4.5 4.7 4.6'), pageFill + stroke('M8 18c2.3-1.3 4.5-5.2 4-6.8-.4-1.2-1.8-.7-1.6.7.3 2.2 2.5 4.5 4.7 4.6', pale)),
 arxiv: pair(pageLine + path('M8.5 11.5l7 6M15.5 11.5l-7 6'), pageFill + stroke('M8.5 11.5l7 6M15.5 11.5l-7 6', pale, 2)),
 'arxiv-logo': brand(uiBrandArtwork.arxiv),
 ieee: brand(uiBrandArtwork.ieee),
 github: brand(uiBrandArtwork.github),
 orcid: brand(uiBrandArtwork.orcid, [12, 12, 11.8]),
 huggingface: brand(uiBrandArtwork.huggingface, [12.025, 11.508, 10.3]),
 modelscope: { line: wideInset(p(modelscope.frame + modelscope.accent)), filled: wideInset(p(modelscope.frame) + s(modelscope.accent)) },
};
