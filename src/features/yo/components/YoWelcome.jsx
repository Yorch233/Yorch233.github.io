import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import YoCloud from './YoCloud.jsx';

const SEEN_KEY = 'yo-welcome.v1';
const WELCOME_DURATION = 4000;

export default function YoWelcome({ onStart, onComplete }) {
	const [visible, setVisible] = useState(false);
	const overlay = useRef(null);
	const timer = useRef(0);
	const showWelcome = useCallback(() => {
		clearTimeout(timer.current);
		onStart();
		setVisible(true);
		timer.current = setTimeout(() => { setVisible(false); onComplete(); }, WELCOME_DURATION);
	}, [onStart, onComplete]);
	useEffect(() => {
		const compact = matchMedia('(max-width: 960px)');
		let seen = false;
		try { seen = localStorage.getItem(SEEN_KEY) === 'seen'; } catch { /* Storage may be unavailable. */ }
		if (seen) onComplete();
		let shown = false;
		const show = () => {
			if (seen || shown || document.hidden || !document.documentElement.matches('.is-revealing, .is-revealed')) return;
			shown = true;
			if (compact.matches) { onComplete(); return; }
			showWelcome();
			try { localStorage.setItem(SEEN_KEY, 'seen'); } catch { /* Show once for this page load. */ }
		};
		const onCompactChange = () => {
			if (!compact.matches || !shown) return;
			clearTimeout(timer.current);
			setVisible(false);
			onComplete();
		};
		window.addEventListener('page:revealing', show);
		window.addEventListener('page:ready', show);
		document.addEventListener('visibilitychange', show);
		compact.addEventListener('change', onCompactChange);
		show();
		return () => {
			clearTimeout(timer.current);
			window.removeEventListener('page:revealing', show);
			window.removeEventListener('page:ready', show);
			document.removeEventListener('visibilitychange', show);
			compact.removeEventListener('change', onCompactChange);
		};
	}, [showWelcome, onComplete]);
	useLayoutEffect(() => {
		const node = overlay.current;
		if (!visible || !node?.showPopover) return;
		node.showPopover();
		const raiseAboveDialog = event => {
			if (event.newState !== 'open' || !event.target.matches?.('dialog:modal')) return;
			// The browser stacks top-layer elements in the order they open.
			node.hidePopover();
			node.showPopover();
		};
		document.addEventListener('toggle', raiseAboveDialog, true);
		return () => document.removeEventListener('toggle', raiseAboveDialog, true);
	}, [visible]);

	return <>
		<div class="yo-welcome-region" role="status" aria-live="polite" aria-atomic="true" style={{ '--welcome-duration': `${WELCOME_DURATION}ms` }}>
			{visible && <div class="yo-welcome-overlay" popover="manual" ref={overlay}>
				<div class="yo-welcome-curtain" aria-hidden="true" />
				<div class="yo-welcome-stage">
					<div class="yo-welcome">
						<div class="yo-welcome-cloud" aria-hidden="true" inert><YoCloud mood="happy" quiet /></div>
						<p>Hi, I’m Yo. Welcome to Qing’s academic home.</p>
					</div>
				</div>
			</div>}
		</div>
	</>;
}
