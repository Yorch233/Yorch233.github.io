// Keep cloud layers continuous across reloads and pause them in hidden tabs.
const root = document.documentElement;
const abort = new AbortController();
const CYCLES = {
	'sky-drift': 180_000,
	'foreground-cloud-drift': 48_000,
	'near-mist-drift': 68_000
};

let phaseSynced = false;
const syncPhase = () => {
	const container = document.querySelector('.home-clouds');
	if (!container || typeof container.getAnimations !== 'function') return false;
	const animations = container.getAnimations({ subtree: true });
	const now = Date.now();
	let applied = 0;
	for (const animation of animations) {
		const cycle = CYCLES[animation.animationName];
		if (!cycle) continue;
		animation.currentTime = now % cycle;
		applied += 1;
	}
	if (applied > 0) phaseSynced = true;
	return applied > 0;
};

const syncVisibility = () => { root.dataset.cloudsPaused = String(document.hidden); };

syncVisibility();
if (!syncPhase()) {
	window.addEventListener('load', () => { if (!phaseSynced) syncPhase(); }, { signal: abort.signal, once: true });
}
document.addEventListener('visibilitychange', syncVisibility, { signal: abort.signal });
window.addEventListener('pageshow', event => {
	syncVisibility();
	if (!event.persisted || !phaseSynced) syncPhase();
}, { signal: abort.signal });

const dispose = () => {
	abort.abort();
	delete root.dataset.cloudsPaused;
};
document.addEventListener('astro:before-swap', dispose, { signal: abort.signal, once: true });
window.addEventListener('pagehide', event => {
	if (!event.persisted) dispose();
}, { signal: abort.signal });
