// Shared expand/collapse motion. Every height disclosure on the site uses one
// spring so opening and closing read as the same material behavior:
// 280ms without overshoot so reading content never bounces. Reduced motion snaps instead.

export const COLLAPSE_DURATION = 280;
export const COLLAPSE_EASING = 'cubic-bezier(.2, .7, .25, 1)';

export const prefersReducedMotion = () =>
	typeof window !== 'undefined' &&
	typeof window.matchMedia === 'function' &&
	window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Read the height a collapsed element would take if its content were free to
// size itself. Called before the animation starts, while no transition runs.
export function measureNaturalHeight(element) {
	const previousHeight = element.style.height;
	element.style.height = 'auto';
	const height = element.getBoundingClientRect().height;
	element.style.height = previousHeight;
	return height;
}
