// Pause the decorative cloud motion in hidden tabs and resume on return.
const root = document.documentElement;
const abort = new AbortController();
const syncVisibility = () => { root.dataset.cloudsPaused = String(document.hidden); };

syncVisibility();
document.addEventListener('visibilitychange', syncVisibility, { signal: abort.signal });
window.addEventListener('pageshow', syncVisibility, { signal: abort.signal });

const dispose = () => {
	abort.abort();
	delete root.dataset.cloudsPaused;
};
document.addEventListener('astro:before-swap', dispose, { signal: abort.signal, once: true });
window.addEventListener('pagehide', event => {
	if (!event.persisted) dispose();
}, { signal: abort.signal });
