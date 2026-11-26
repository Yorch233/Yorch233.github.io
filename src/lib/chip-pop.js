import { prefersReducedMotion } from './collapse-motion.js';

// Selection feedback for the demo chips: a spring pulse from the resting scale
// up to 1.12 and back. Animating the clicked DOM node directly keeps the pulse
// on exactly that chip while Preact re-renders its selected state and colors.
export const CHIP_POP_SCALE = 1.12;
export const CHIP_POP_STEP_MS = 300;

const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const RETURN = 'cubic-bezier(.2, .7, .25, 1)';
const POP_ANIMATION_ID = 'chip-select-pop';

export function popChip(element) {
	if (!element || prefersReducedMotion() || typeof element.animate !== 'function') return;
	for (const animation of element.getAnimations()) {
		if (animation.id === POP_ANIMATION_ID) animation.cancel();
	}
	const animation = element.animate(
		[
			{ transform: 'scale(1)', easing: SPRING },
			// A spring on the return leg overshoots below 1 and briefly shrinks
			// a minimum-size touch target. Ease back without undershooting it.
			{ transform: `scale(${CHIP_POP_SCALE})`, easing: RETURN },
			{ transform: 'scale(1)' }
		],
		{ duration: CHIP_POP_STEP_MS * 2, id: POP_ANIMATION_ID }
	);
	// Keep the pulse above its neighbours while it overflows the row gap.
	element.style.zIndex = '2';
	const release = () => {
		if (element.style.zIndex === '2') element.style.zIndex = '';
	};
	animation.finished.then(release).catch(release);
}
