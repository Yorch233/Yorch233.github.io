const units = [
	'.home-utilities',
	'.about-portrait', '.hero-name', '.about-role', '.about-links > a',
	'.about-bio-full > p',
	'.home-reading-card-head', '.card-body .pub', '.card-body .timeline-heading',
	'.card-body .timeline-item', '.card-body .news-toggle', '.card-body .awards > li',
	'.card-contact > *', '.yo-companion', '.home-footer'
].join(',');

function enterHome() {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	if (reduced.matches || document.hidden || !Element.prototype.animate) return;

	const nav = document.querySelector('.actions-pill');
	const fixedNav = nav && getComputedStyle(nav).position === 'fixed';
	const selector = fixedNav ? units + ',.brand,.actions-pill' : units + ',.identity-nav';
	const width = document.documentElement.clientWidth;
	const height = document.documentElement.clientHeight;
	// Each unit starts this much lower. A unit at the very end of the document
	// only fades: starting lower would make the page scrollable, and its
	// scrollbar flash, until the entrance settles.
	const rise = 6;
	const bottom = document.documentElement.scrollHeight - window.scrollY;
	const items = Array.from(document.querySelectorAll(selector)).flatMap(element => {
		const rect = element.getBoundingClientRect();
		const style = getComputedStyle(element);
		if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width ||
			style.visibility !== 'visible' || Number(style.opacity) === 0) return [];
			return [{ element, top: Math.max(0, rect.top), opacity: style.opacity, translate: style.translate, rises: rect.bottom + rise <= bottom }];
	}).sort((a, b) => a.top - b.top);
	if (!items.length) return;

	let row = -1;
	let rowTop = -Infinity;
	for (const item of items) {
		if (item.top - rowTop > 12) { row++; rowTop = item.top; }
		item.row = row;
	}
		const step = Math.min(24, 180 / Math.max(1, row));
		const play = (element, frames, delay) => element.animate(frames, {
			duration: 360, delay, easing: 'cubic-bezier(.2, .7, .25, 1)', fill: 'backwards'
		});
	const surfaces = new Map();
	const animations = items.map(item => {
		const delay = item.row * step;
		const surface = item.element.closest('.about-panel, .home-reading-card') ||
			(fixedNav && item.element.matches('.brand') ? item.element.closest('.identity-nav') : null);
		if (surface && !surfaces.has(surface)) surfaces.set(surface, delay);
			return play(item.element, [
				{ opacity: 0, translate: item.rises ? `0 ${rise}px` : item.translate },
				{ opacity: item.opacity, translate: item.translate }
			], delay);
	});
	// Fade the reading surfaces without moving ancestors of individual rows or fixed controls.
	for (const [surface, delay] of surfaces) {
		animations.push(play(surface, [{ opacity: 0 }, { opacity: getComputedStyle(surface).opacity }], delay));
	}

	const listeners = new AbortController();
	const stop = () => animations.forEach(animation => animation.cancel());
	for (const type of ['pointerdown', 'touchstart', 'wheel', 'focusin']) {
		window.addEventListener(type, stop, { capture: true, passive: true, signal: listeners.signal });
	}
	reduced.addEventListener('change', stop, { signal: listeners.signal });
	document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, { signal: listeners.signal });
	return Promise.allSettled(animations.map(animation => animation.finished)).then(() => listeners.abort());
}

window.addEventListener('home:entrance', event => {
	const finished = enterHome();
	if (finished) event.detail.finished.push(finished);
}, { once: true });
