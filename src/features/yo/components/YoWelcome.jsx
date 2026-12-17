import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { mascot } from '@/data/mascot';
import YoCloud from './YoCloud.jsx';

const SEEN_KEY = 'yo-welcome.v1';
const ENTER_DURATION = 460;
const REST_DURATION = 2500;
const EXIT_DURATION = 320;
const HANDOFF_DELAY = 170;
const REDUCED_DURATION = 2800;

export default function YoWelcome({ onStart, onComplete }) {
	const [phase, setPhase] = useState('idle');
	const phaseRef = useRef('idle');
	phaseRef.current = phase;
	const overlay = useRef(null);
	const timers = useRef([]);
	const handedOff = useRef(false);

	const clearTimers = useCallback(() => {
		for (const id of timers.current) clearTimeout(id);
		timers.current = [];
	}, []);
	const schedule = useCallback((fn, ms) => {
		const id = setTimeout(fn, ms);
		timers.current.push(id);
		return id;
	}, []);
	const completeHandoff = useCallback(() => {
		if (handedOff.current) return;
		handedOff.current = true;
		onComplete();
	}, [onComplete]);

	const finishExit = useCallback(() => {
		clearTimers();
		setPhase('idle');
		completeHandoff();
	}, [clearTimers, completeHandoff]);

	const beginExit = useCallback(() => {
		if (phaseRef.current === 'idle' || phaseRef.current === 'exiting') return;
		clearTimers();
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			finishExit();
			return;
		}
		setPhase('exiting');
		schedule(completeHandoff, HANDOFF_DELAY);
		schedule(finishExit, EXIT_DURATION + 60);
	}, [clearTimers, completeHandoff, finishExit, schedule]);

	const showWelcome = useCallback(() => {
		clearTimers();
		handedOff.current = false;
		onStart();
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			setPhase('resting');
			schedule(finishExit, REDUCED_DURATION);
			return;
		}
		setPhase('entering');
		schedule(() => setPhase('resting'), ENTER_DURATION);
		schedule(beginExit, ENTER_DURATION + REST_DURATION);
	}, [beginExit, clearTimers, finishExit, onStart, schedule]);

	useEffect(() => {
		const compact = matchMedia('(max-width: 960px)');
		let seen = false;
		try { seen = localStorage.getItem(SEEN_KEY) === 'seen'; } catch { /* Storage may be unavailable. */ }
		if (seen) completeHandoff();
		let shown = false;
		const show = () => {
			if (seen || shown || document.hidden || !document.documentElement.matches('.is-revealing, .is-revealed')) return;
			shown = true;
			if (compact.matches) { completeHandoff(); return; }
			showWelcome();
			try { localStorage.setItem(SEEN_KEY, 'seen'); } catch { /* Show once for this page load. */ }
		};
		const onCompactChange = () => {
			if (!compact.matches || !shown) return;
			finishExit();
		};
		window.addEventListener('page:revealing', show);
		window.addEventListener('page:ready', show);
		document.addEventListener('visibilitychange', show);
		compact.addEventListener('change', onCompactChange);
		show();
		return () => {
			clearTimers();
			window.removeEventListener('page:revealing', show);
			window.removeEventListener('page:ready', show);
			document.removeEventListener('visibilitychange', show);
			compact.removeEventListener('change', onCompactChange);
		};
	}, [clearTimers, completeHandoff, finishExit, showWelcome]);

	useEffect(() => {
		if (phase !== 'entering' && phase !== 'resting') return;
		const onKeyDown = event => {
			if (event.key === 'Escape' && !document.querySelector('dialog[open], .yo-actions-panel:not([hidden])')) {
				beginExit();
			}
		};
		document.addEventListener('keydown', onKeyDown);
		return () => document.removeEventListener('keydown', onKeyDown);
	}, [beginExit, phase]);

	const visible = phase !== 'idle';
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
		<div class="yo-welcome-region" role="status" aria-live="polite" aria-atomic="true">
			{visible && <div class="yo-welcome-overlay" data-phase={phase} popover="manual" ref={overlay}>
				<div class="yo-welcome-stage">
					<div class="yo-welcome" onAnimationEnd={event => {
						if (event.target === event.currentTarget && event.animationName === 'yo-welcome-exit') finishExit();
					}}>
						<div class="yo-welcome-cloud" aria-hidden="true" inert><YoCloud mood="happy" quiet /></div>
						<p><strong class="yo-welcome-lead">Hi, I’m {mascot.name}.</strong> Welcome to Qing’s academic home.</p>
					</div>
				</div>
			</div>}
		</div>
	</>;
}
