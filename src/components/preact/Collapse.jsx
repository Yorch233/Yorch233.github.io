import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { COLLAPSE_DURATION, COLLAPSE_EASING, measureNaturalHeight, prefersReducedMotion } from '../../lib/collapse-motion.js';

/**
 * Height-animated disclosure shared by the homepage and both demos.
 *
 * The wrapper is zero-height while closed, so it leaves no gap and Playwright
 * treats it as hidden. Content stays mounted (it is inert and aria-hidden
 * instead of `hidden`) so `open` changes can animate; callers that must mount
 * lazily pass children only while their own "rendered" flag is set and use
 * onSettled(false) to release them once the collapse has finished.
 */
export default function Collapse({ open, id, class: className = '', onSettled, children, ...rest }) {
	const elementRef = useRef(null);
	const previousOpen = useRef(open);
	const animationRef = useRef(null);
	const settledRef = useRef(onSettled);
	settledRef.current = onSettled;
	const [settled, setSettled] = useState(open);

	useEffect(() => () => {
		animationRef.current?.cancel();
		animationRef.current = null;
	}, []);

	useLayoutEffect(() => {
		if (previousOpen.current === open) return;
		previousOpen.current = open;
		const element = elementRef.current;
		if (!element) return;
		// Capture the live height before cancelling a running sweep so reversing
		// direction mid-animation starts from where the panel currently is.
		const from = element.getBoundingClientRect().height;
		animationRef.current?.cancel();
		animationRef.current = null;
		setSettled(open);
		const announce = () => settledRef.current?.(open);
		if (prefersReducedMotion() || typeof element.animate !== 'function') {
			element.style.overflow = '';
			announce();
			return;
		}
		const to = open ? measureNaturalHeight(element) : 0;
		if (Math.abs(to - from) < 1) {
			element.style.overflow = '';
			announce();
			return;
		}
		element.style.overflow = 'hidden';
		const animation = element.animate(
			[{ height: `${from}px` }, { height: `${to}px` }],
			{ duration: COLLAPSE_DURATION, easing: COLLAPSE_EASING }
		);
		animationRef.current = animation;
		animation.finished.then(() => {
			if (animationRef.current !== animation) return;
			animationRef.current = null;
			element.style.overflow = '';
			settledRef.current?.(open);
		}).catch(() => {});
	}, [open]);

	return <div
		{...rest}
		ref={elementRef}
		id={id}
		class={'collapse' + (className ? ' ' + className : '')}
		data-settled={settled ? 'true' : 'false'}
		inert={open ? undefined : true}
		aria-hidden={open ? undefined : 'true'}
	>
		<div class="collapse-inner">{children}</div>
	</div>;
}
