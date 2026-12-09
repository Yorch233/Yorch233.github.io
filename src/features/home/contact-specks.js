// Light motes for the contact card, built by the island once it hydrates:
// prerendering the field would push /contact past its HTML budget.
// A mote fades in, drifts with the ripple current while swaying sideways, and
// fades out again. Nearer motes are larger and faster; far ones hang back.
// The table is seeded, so every visit and every build draw the same field.

const COUNT = 288;
// An R2 sequence spreads the paths evenly, with no clumps or voids.
const SPREAD = [0.7548776662466927, 0.5698402909980532];
// The current runs diagonally across the card.
const CURRENT = Math.atan2(4, 7.2);
// Travel and sway use the card's width and height as their respective units.
const SHAPE = 3.6;
// Core size in px, peak opacity, lifetime in s, and travel and sway as shares
// of the card width, from the far motes to the near ones.
const TIERS = [
	{ size: [1.1, 1.5], peak: [.3, .5], life: [20, 32], travel: [5, 11], sway: [.5, 1.1] },
	{ size: [1.6, 2.2], peak: [.5, .75], life: [15, 24], travel: [9, 17], sway: [.9, 1.9] },
	{ size: [2.6, 3.4], peak: [.38, .58], life: [14, 22], travel: [12, 22], sway: [1.3, 2.6] }
];

const between = (random, [min, max]) => min + (max - min) * random();
const degrees = Math.PI / 180;
const trim = value => String(value).replace(/^(-?)0\./, '$1.');
const fixed = (value, digits, suffix = '') => trim(value.toFixed(digits)) + suffix;

const contactSpecks = (() => {
	let seed = 0x1f2e3d4c;
	const random = () => {
		seed = seed + 0x6D2B79F5 | 0;
		let value = Math.imul(seed ^ seed >>> 15, 1 | seed);
		value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
		return ((value ^ value >>> 14) >>> 0) / 4294967296;
	};
	return Array.from({ length: COUNT }, (_, index) => {
		const roll = random();
		const tier = roll < .58 ? TIERS[0] : roll < .9 ? TIERS[1] : TIERS[2];
		const angle = CURRENT + (random() - .5) * 100 * degrees;
		const travel = between(random, tier.travel);
		// Steep paths would cross the card's height, so they flatten first.
		const dx = Math.cos(angle) * travel;
		const dy = Math.max(-56, Math.min(56, Math.sin(angle) * travel * SHAPE));
		const sway = between(random, tier.sway);
		const swayAngle = angle + Math.PI / 2 + (random() - .5) * 70 * degrees;
		const ax = Math.cos(swayAngle) * sway;
		const ay = Math.sin(swayAngle) * sway * SHAPE;
		// Centres reach half a path past each edge, so the motes drifting in and
		// out keep the field even right up to the border of the card.
		const reachX = Math.abs(dx) / 2 + Math.abs(ax), reachY = Math.abs(dy) / 2 + Math.abs(ay);
		const life = between(random, tier.life);
		// A negative wait starts each mote partway through its life, so the
		// field is already spread across the card when it appears.
		const wait = -random() * life;
		return {
			'--x': fixed(-reachX + ((.5 + SPREAD[0] * (index + .5)) % 1) * (100 + 2 * reachX), 1, '%'),
			'--y': fixed(-reachY + ((.5 + SPREAD[1] * (index + .5)) % 1) * (100 + 2 * reachY), 1, '%'),
			'--dx': fixed(dx, 1, 'cqw'), '--dy': fixed(dy, 1, 'cqh'),
			'--ax': fixed(ax, 1, 'cqw'), '--ay': fixed(ay, 1, 'cqh'),
			'--s': fixed(between(random, tier.size), 2, 'px'),
			'--o': fixed(between(random, tier.peak), 2),
			'--life': fixed(life, 1, 's'),
			'--wait': fixed(wait, 1, 's')
		};
	});
})();

export function mountContactSpecks(host) {
	const nodes = contactSpecks.map(style => {
		const mote = document.createElement('i');
		for (const [name, value] of Object.entries(style)) mote.style.setProperty(name, value);
		return mote;
	});
	host.append(...nodes);
	const frame = requestAnimationFrame(() => host.classList.add('is-ready'));
	return () => {
		cancelAnimationFrame(frame);
		nodes.forEach(mote => mote.remove());
		host.classList.remove('is-ready');
	};
}
