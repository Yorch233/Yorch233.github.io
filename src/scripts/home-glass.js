// Size-aware capsule lenses, inspired by https://github.com/huozhi/vaso.
// Keep the effect on the backdrop: text and interactive controls are never filtered.
const chromium = /Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent) && !/CriOS|EdgiOS/.test(navigator.userAgent);
if (chromium && CSS.supports('backdrop-filter', 'url(#lens)')) {
	const ns = 'http://www.w3.org/2000/svg';
	const lenses = new Map();
	const cache = new Map();
	let counter = 0;
	let timer;
	let frame;
	let lastFrame = 0;
	let elapsedCarry = 0;
	const springStep = 1000 / 60;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const compact = matchMedia('(max-width: 960px)');
	const useLens = element => (!compact.matches || element.matches('.home-ref .topbar .floating-capsule')) && !element.matches('.home-nav-glass') && Math.min(element.offsetWidth, element.offsetHeight) >= 32;
	const bend = t => (1 - Math.min(1, Math.max(0, t))) ** 2.6;
	const compactBend = t => {
		const u = 1 - Math.min(1, Math.max(0, t));
		const slope = u ** 3 / Math.max(1e-9, 1 - u ** 4) ** .75;
		const angle = Math.atan(slope);
		return Math.tan(angle - Math.asin(Math.sin(angle) / 1.5));
	};
	const strength = lens => lens.baseScale * (1 + lens.energy * .2);
	const tick = time => {
		frame = null;
		// Advance the spring by elapsed time rather than by rendered frames, so
		// keyboard and pointer feedback keep the same timing on slower screens.
		elapsedCarry += Math.min(100, Math.max(0, time - lastFrame));
		lastFrame = time;
		const steps = Math.floor(elapsedCarry / springStep);
		if (!steps) {
			frame = requestAnimationFrame(tick);
			return;
		}
		elapsedCarry -= steps * springStep;
		let moving = false;
		lenses.forEach((lens, element) => {
			if (!element.isConnected) return;
			// Do not repaint unrelated, already-settled backdrop filters.
			if (lens.energy === lens.target && lens.velocity === 0) return;
			for (let step = 0; step < steps; step += 1) {
				lens.velocity = (lens.velocity + (lens.target - lens.energy) * .12) * .72;
				lens.energy += lens.velocity;
			}
			if (Math.abs(lens.target - lens.energy) + Math.abs(lens.velocity) < .002) {
				lens.energy = lens.target;
				lens.velocity = 0;
			} else moving = true;
			lens.displacements?.forEach((node, index) => node.setAttribute('scale', String(strength(lens) * (lens.split ? [1, 1.15, .85][index] : 1))));
			element.style.setProperty('--glass-flow', String(lens.energy));
		});
		if (moving) frame = requestAnimationFrame(tick);
		else elapsedCarry = 0;
	};
	const energize = (lens, target) => {
		lens.target = reduced.matches || document.hidden ? 0 : target;
		if (!frame && (lens.energy !== lens.target || lens.velocity !== 0)) {
			lastFrame = performance.now();
			elapsedCarry = 0;
			frame = requestAnimationFrame(tick);
		}
	};
	const primitive = (name, attrs) => {
		const node = document.createElementNS(ns, name);
		Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
		return node;
	};
	const paint = async (element, lens) => {
		if (!useLens(element)) return;
		const width = Math.round(element.offsetWidth);
		const height = Math.round(element.offsetHeight);
		if (!width || !height) return;
		const radius = Math.min(Math.min(width, height) / 2, parseFloat(getComputedStyle(element).borderTopLeftRadius) || Math.min(width, height) / 2);
		// The overview cards carry the boldest refraction; capsules keep their calmer material.
		const bold = element.matches('.home-reading-card');
		const rim = compact.matches ? radius * .8 : Math.max(4, Math.min(bold ? 64 : 44, width / 3.5, height / 3.5));
		lens.baseScale = compact.matches ? 2 * radius * .8 * .35 * Number(element.dataset.glassDepth || 1) : 2 * (bold ? 1.5 : 1.1) * rim;
		lens.filter.setAttribute('data-rest-scale', String(lens.baseScale));
		const key = `${width}:${height}:${radius}:${rim}:${compact.matches}`;
		if (lens.key === key) return;
		lens.key = key;
		let map = cache.get(key);
		if (!map) {
			// Generate at capped resolution once per size, never on animation frames.
			const ratio = Math.min(1, Math.sqrt(160000 / (width * height)));
			const canvas = document.createElement('canvas');
			canvas.width = Math.max(1, Math.round(width * ratio));
			canvas.height = Math.max(1, Math.round(height * ratio));
			const context = canvas.getContext('2d');
			if (!context) return;
			const image = context.createImageData(canvas.width, canvas.height);
			for (let y = 0; y < canvas.height; y++) {
				for (let x = 0; x < canvas.width; x++) {
					const px = (x + .5) / ratio - width / 2;
					const py = (y + .5) / ratio - height / 2;
					const dx = px - Math.max(-width / 2 + radius, Math.min(width / 2 - radius, px));
					const dy = py - Math.max(-height / 2 + radius, Math.min(height / 2 - radius, py));
					const length = Math.hypot(dx, dy);
					const distance = radius - length;
					// Monotonic bending: strongest at the rim, smoothly flat inside.
					const amount = distance < rim ? (compact.matches ? compactBend(distance / rim) / compactBend(0) : bend(distance / rim)) : 0;
					const index = (y * canvas.width + x) * 4;
					image.data[index] = 128 - 127 * amount * dx / Math.max(length, 1);
					image.data[index + 1] = 128 - 127 * amount * dy / Math.max(length, 1);
					image.data[index + 2] = 128;
					image.data[index + 3] = 255;
				}
			}
			context.putImageData(image, 0, 0);
			map = canvas.toDataURL();
			if (cache.size >= 24) cache.delete(cache.keys().next().value);
			cache.set(key, map);
		}
		const decoded = new Image();
		decoded.src = map;
		try { await decoded.decode(); } catch { return; }
		if (!element.isConnected || lenses.get(element) !== lens || lens.key !== key || !useLens(element) || element.offsetWidth !== width || element.offsetHeight !== height) return;
		lens.filter.replaceChildren(primitive('feImage', { href: map, width, height, preserveAspectRatio: 'none', result: 'lens' }));
		if (lens.headerCapsule) {
			lens.filter.setAttribute('width', String(width));
			lens.filter.setAttribute('height', String(height));
		}
		// Compact screens retain the existing achromatic capsule. Wide screens split
		// the three channels slightly at the rim while leaving the center flat.
		lens.split = !compact.matches;
		lens.displacements = [];
		const channels = lens.split ? ['g', 'r', 'b'] : ['all'];
		channels.forEach((channel, index) => {
			const displaced = primitive('feDisplacementMap', { in: 'SourceGraphic', in2: 'lens', scale: strength(lens) * (lens.split ? [1, 1.15, .85][index] : 1), xChannelSelector: 'R', yChannelSelector: 'G', result: `bend-${channel}` });
			lens.displacements.push(displaced);
			lens.filter.append(displaced);
			if (lens.split) {
				const matrices = ['0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'];
				lens.filter.append(primitive('feColorMatrix', { in: `bend-${channel}`, type: 'matrix', values: matrices[index], result: `channel-${channel}` }));
			}
		});
		if (lens.split) {
			lens.filter.append(primitive('feBlend', { in: 'channel-r', in2: 'channel-g', mode: 'screen', result: 'rg' }));
			lens.filter.append(primitive('feBlend', { in: 'rg', in2: 'channel-b', mode: 'screen' }));
		}
		element.style.setProperty('--glass-refraction', `url(#${lens.filter.id})`);
	};
	const resize = new ResizeObserver(entries => {
		// Resize the lens image before paint; the filter region stays relative so
		// edge displacement always samples real backdrop. Regenerate once settled.
		entries.forEach(({ target }) => {
			const lens = lenses.get(target);
			if (!lens || !target.offsetWidth || !target.offsetHeight) return;
			const image = lens.filter.querySelector('feImage');
			image?.setAttribute('width', String(target.offsetWidth));
			image?.setAttribute('height', String(target.offsetHeight));
			if (lens.headerCapsule) {
				lens.filter.setAttribute('width', String(target.offsetWidth));
				lens.filter.setAttribute('height', String(target.offsetHeight));
			}
		});
		clearTimeout(timer);
		timer = setTimeout(() => lenses.forEach((lens, element) => paint(element, lens)), 100);
	});
	const release = (element, lens) => {
		resize.unobserve(element);
		lens.key = null;
		lens.abort.abort();
		lens.svg.remove();
		for (const name of ['--glass-refraction', '--glass-flow', '--glass-x', '--glass-y']) element.style.removeProperty(name);
		lenses.delete(element);
	};
	const reconcile = () => {
		lenses.forEach((lens, element) => {
			if (!element.isConnected || !useLens(element)) release(element, lens);
		});
		document.querySelectorAll('.home-ref :is(.floating-capsule, .home-nav-glass, .home-reading-card), .demo-floating-header .floating-capsule, .demo-return .floating-capsule, .demo-section-toggle.floating-capsule').forEach(element => {
			if (!useLens(element) || lenses.has(element)) return;
			const headerCapsule = element.matches('.home-ref .topbar .identity-nav');
			const region = headerCapsule
				? { filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: element.offsetWidth, height: element.offsetHeight }
				: { x: '-30%', y: '-30%', width: '160%', height: '160%' };
			const filter = primitive('filter', { id: `home-lens-${++counter}`, primitiveUnits: 'userSpaceOnUse', ...region, 'color-interpolation-filters': 'sRGB' });
			const svg = primitive('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
			svg.classList.add('glass-defs');
			const defs = primitive('defs', {});
			defs.append(filter);
			svg.append(defs);
			document.body.append(svg);
			const lens = { svg, filter, headerCapsule, key: null, energy: 0, velocity: 0, target: 0, abort: new AbortController() };
			const options = { signal: lens.abort.signal, passive: true };
			element.addEventListener('glass:depth', event => {
				lens.baseScale = Math.min(element.offsetWidth, element.offsetHeight) * .42 * event.detail;
				lens.displacements?.forEach((node, index) => node.setAttribute('scale', String(strength(lens) * (lens.split ? [1, 1.15, .85][index] : 1))));
			}, options);
			element.addEventListener('pointermove', event => {
				if (reduced.matches || event.pointerType === 'touch') return;
				const rect = element.getBoundingClientRect();
				element.style.setProperty('--glass-x', `${(event.clientX - rect.left) / rect.width * 100}%`);
				element.style.setProperty('--glass-y', `${(event.clientY - rect.top) / rect.height * 100}%`);
				energize(lens, .55);
			}, options);
			element.addEventListener('pointerleave', () => energize(lens, 0), options);
			element.addEventListener('pointerdown', () => energize(lens, 1), options);
			for (const type of ['pointerup', 'pointercancel']) element.addEventListener(type, () => energize(lens, 0), options);
			// Container capsules respond to their links and buttons without extra tab stops.
			element.addEventListener('focusin', () => energize(lens, .35), options);
			element.addEventListener('focusout', event => {
				if (!element.contains(event.relatedTarget)) energize(lens, 0);
			}, options);
			lenses.set(element, lens);
			paint(element, lens);
			resize.observe(element);
		});
	};
	const mutation = new MutationObserver(reconcile);
	const main = document.querySelector('.home-main');
	// Observe the island host too: hydration may not have produced .home-main yet.
	const host = main ?? document.querySelector('#main-content') ?? document.querySelector('.demo-floating-header');
	if (host) mutation.observe(host, { childList: true, subtree: true });
	const changeLayout = () => { lenses.forEach((lens, element) => release(element, lens)); reconcile(); };
	compact.addEventListener('change', changeLayout);
	reconcile();
	const settle = () => {
		if (!reduced.matches && !document.hidden) return;
		if (frame) cancelAnimationFrame(frame);
		frame = null;
		elapsedCarry = 0;
		lenses.forEach((lens, element) => {
			lens.energy = lens.velocity = lens.target = 0;
			lens.displacements?.forEach((node, index) => node.setAttribute('scale', String(lens.baseScale * (lens.split ? [1, 1.15, .85][index] : 1))));
			element.style.setProperty('--glass-flow', '0');
		});
	};
	reduced.addEventListener('change', settle);
	document.addEventListener('visibilitychange', settle);
	window.addEventListener('pagehide', (event) => {
		if (event.persisted) return;
		clearTimeout(timer);
		if (frame) cancelAnimationFrame(frame);
		reduced.removeEventListener('change', settle);
		compact.removeEventListener('change', changeLayout);
		document.removeEventListener('visibilitychange', settle);
		resize.disconnect();
		mutation.disconnect();
		lenses.forEach((lens, element) => {
			lens.abort.abort();
			lens.svg.remove();
			for (const name of ['--glass-refraction', '--glass-flow', '--glass-x', '--glass-y']) element.style.removeProperty(name);
		});
		lenses.clear();
		cache.clear();
	});
}
