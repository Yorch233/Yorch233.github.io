import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import YoCloud from './YoCloud.jsx';
import YoWelcome from './YoWelcome.jsx';
import YoDialogue from './YoDialogue.jsx';
import YoActions from './YoActions.jsx';
import { useYoMachine } from '@/features/yo/yo-machine.js';
import { mascot } from '@/data/mascot';

const GREETING = `I'm ${mascot.name}, Qing's Bot. Let's meet Qing!`;
const BUBBLE = '.yo-companion-bubble';
const MOOD_LINES = {
	waiting: ['Take your time. I’m here when you need me.', 'No rush. I’ll keep watch.', 'Standing by whenever you need me.'],
	sleeping: ['Zzz. Dreaming of clearer sound.', 'Zzz. Five more minutes.', 'Shh. The little cloud is recharging.'],
	daydreaming: ['Hmm… what shall we explore next?', 'Just floating along on a tiny idea.', 'Cloud thoughts drift by slowly.'],
	thinking: ['A little thought is taking shape.', 'Hmm. Let me mull this over.', 'Quietly lining up some ideas.'],
	studying: ['One page at a time.', 'A few more notes, then a stretch.', 'Reading a little more.'],
	'writing-paper': ['A little reading, a little thinking, a little writing.', 'Finding the right words, one line at a time.', 'The draft grows slowly but surely.'],
	coding: ['Tap, tap. A little cloud at the keyboard.', 'Fixing one bug and finding two more.', 'The terminal is my weather today.'],
	hungry: ['Time for a tiny burger break.', 'My tummy is rumbling a little.', 'A small snack would really help.'],
	'eat-burger': ['One little bite. Mmm!', 'Nom nom. Best cloud meal ever.', 'Burgers make everything better.'],
	'drink-coffee': ['A quiet coffee break.', 'Sip. The clouds can wait.', 'Warm cup, calm cloud.'],
	boring: ['Maybe a little daydream?', 'Nothing to do. I’ll hum a tune.', 'It’s very quiet around here.'],
	embarrassed: ['A shy little cloud smile.', 'Oops. You saw that?', 'Hiding behind my glasses.']
};

export default function YoStage({ topic, topicLine, compactScreen, clearSignal }) {
	const [pointerHint, setPointerHint] = useState(null);
	const [focusHint, setFocusHint] = useState(null);
	const [note, setNote] = useState(null);
	const [companionHovered, setCompanionHovered] = useState(false);
	const [companionFocused, setCompanionFocused] = useState(false);
	const [awake, setAwake] = useState(false);
	const [greetingComplete, setGreetingComplete] = useState(false);
	const [greetingHandoff, setGreetingHandoff] = useState(false);
	const greetingRan = useRef(false);
	const startGreeting = useCallback(() => {
		greetingRan.current = true;
		setGreetingComplete(false);
		setGreetingHandoff(false);
	}, []);
	const completeGreeting = useCallback(() => {
		setGreetingComplete(true);
		if (greetingRan.current) {
			greetingRan.current = false;
			setGreetingHandoff(true);
		}
	}, []);
	useEffect(() => {
		if (!greetingHandoff) return;
		const timer = setTimeout(() => setGreetingHandoff(false), 600);
		return () => clearTimeout(timer);
	}, [greetingHandoff]);
	const awakeRef = useRef(false);
	awakeRef.current = awake;
	const peeking = !awake;
	const companion = useRef(null);
	const noteTimer = useRef(0);
	const hintPointer = useRef(null);
	const { mood, acting, react, reset, stopSpeech, waitingQuiet, onVisibilityChange } = useYoMachine({
		reading: Boolean(topic),
		hidden: compactScreen,
		attentive: !compactScreen && (Boolean(pointerHint ?? focusHint) || companionHovered || companionFocused)
	});
	// A requested animation keeps its line in the bubble until it ends; only
	// direct feedback (a note) may cut in. Content hints wait for the next one.
	const hover = awake && !acting ? pointerHint ?? focusHint : null;

	const clearFeedback = useCallback(() => {
		clearTimeout(noteTimer.current);
		setNote(null);
		setPointerHint(null);
		setFocusHint(null);
		reset();
	}, [reset]);

	const prevClear = useRef(clearSignal);
	useEffect(() => {
		if (prevClear.current !== clearSignal) {
			prevClear.current = clearSignal;
			clearFeedback();
		}
	}, [clearFeedback, clearSignal]);

	const tuck = useCallback(() => {
		setAwake(false);
		setCompanionHovered(false);
		setCompanionFocused(false);
		clearFeedback();
		companion.current?.querySelector('.yo-cloud')?.focus({ preventScroll: true });
	}, [clearFeedback]);

	useEffect(() => {
		// The menu can handle Escape before or after this document listener.
		// In either order, leave its dialogue open when the menu handles Escape.
		const escape = event => {
			if (event.key === 'Escape' && awake && !event.defaultPrevented && !document.querySelector('dialog[open], .yo-actions-panel:not([hidden])')) tuck();
		};
		document.addEventListener('keydown', escape);
		return () => document.removeEventListener('keydown', escape);
	}, [awake, tuck]);

	const announce = useCallback((text, duration = 2400) => {
		clearTimeout(noteTimer.current);
		setNote(text);
		noteTimer.current = setTimeout(() => setNote(null), duration);
	}, []);

	useEffect(() => () => clearTimeout(noteTimer.current), []);

	useEffect(() => {
		const hint = (target) => {
			const element = target?.closest?.('[data-yo-say], .news a, .tip[data-tip]');
			if (!element) return null;
			if (element.hasAttribute('data-yo-say')) {
				// Once Yo is awake his own hover shows the current state's line;
				// the pat invitation only narrates while he peeks from the edge.
				if (awakeRef.current && element.classList.contains('yo-companion-avatar')) return null;
				return element.getAttribute('data-yo-say');
			}
			if (element.matches('.tip')) return 'This competition is called ' + element.dataset.tip + '.';
			const href = element.getAttribute('href');
			if (href?.startsWith('https://arxiv.org/')) return 'Read the research preprint on arXiv.';
			if (href?.startsWith('https://github.com/')) return 'The implementation is open source. Take a peek on GitHub!';
			if (href === '/RSB/') return 'Want to hear the difference? Let’s try the RSB Demo.';
			if (href === '/CoF/') return 'Let’s explore the CoF Demo and its results.';
			if (href === '/publications') return "Let's find this paper in Publications.";
			return element.closest('[data-yo-say]')?.getAttribute('data-yo-say') ?? null;
		};
		let pointerTarget = null, focusTarget = null, scrollFrame = 0;
		const underPointer = (x, y) => document.elementsFromPoint(x, y).find(element => !element.closest(BUBBLE)) ?? null;
		const content = (event, node) => node instanceof Element && node.closest(BUBBLE) ? underPointer(event.clientX, event.clientY) : node;
		const pointer = (event) => {
			if (event.pointerType === 'touch') return;
			hintPointer.current = { x: event.clientX, y: event.clientY };
			pointerTarget = content(event, event.target);
			setPointerHint(hint(pointerTarget));
		};
		const move = (event) => {
			if (event.pointerType === 'touch') return;
			hintPointer.current = { x: event.clientX, y: event.clientY };
			if (pointerTarget !== event.target) pointer(event);
		};
		const leave = (event) => {
			if (event.pointerType === 'touch') return;
			if (!event.relatedTarget) hintPointer.current = null;
			pointerTarget = content(event, event.relatedTarget);
			setPointerHint(hint(pointerTarget));
		};
		const focusHintFor = target => target?.matches?.(':focus-visible') ? hint(target) : null;
		const focus = (event) => { focusTarget = event.target; setFocusHint(focusHintFor(focusTarget)); };
		const blur = (event) => { focusTarget = event.relatedTarget; setFocusHint(focusHintFor(focusTarget)); };
		const press = () => { focusTarget = null; setFocusHint(null); };
		const refresh = () => {
			const point = hintPointer.current;
			pointerTarget = point ? underPointer(point.x, point.y) : null;
			if (!focusTarget?.isConnected) focusTarget = null;
			setPointerHint(hint(pointerTarget));
			setFocusHint(focusHintFor(focusTarget));
		};
		const clear = () => { hintPointer.current = pointerTarget = focusTarget = null; refresh(); };
		const hidden = () => { if (document.hidden) clear(); };
		const hovered = () => setCompanionHovered(Boolean(companion.current?.matches(':hover')));
		const scroll = () => {
			cancelAnimationFrame(scrollFrame);
			scrollFrame = requestAnimationFrame(refresh);
		};
		const observer = new MutationObserver(refresh);
		const layout = document.querySelector('.layout');
		if (layout) observer.observe(layout, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-yo-say'] });
		document.addEventListener('pointerover', pointer);
		document.addEventListener('pointermove', move, { passive: true });
		document.addEventListener('pointerdown', press, { passive: true });
		document.addEventListener('pointerout', leave);
		for (const type of ['pointerover', 'pointerout', 'pointermove']) document.addEventListener(type, hovered, { passive: true, capture: true });
		document.addEventListener('focusin', focus);
		document.addEventListener('focusout', blur);
		document.addEventListener('visibilitychange', hidden);
		window.addEventListener('blur', clear);
		window.addEventListener('scroll', scroll, { passive: true, capture: true });
		return () => {
			cancelAnimationFrame(scrollFrame);
			hintPointer.current = null;
			observer.disconnect();
			document.removeEventListener('pointerover', pointer);
			document.removeEventListener('pointermove', move);
			document.removeEventListener('pointerdown', press);
			document.removeEventListener('pointerout', leave);
			for (const type of ['pointerover', 'pointerout', 'pointermove']) document.removeEventListener(type, hovered, true);
			document.removeEventListener('focusin', focus);
			document.removeEventListener('focusout', blur);
			document.removeEventListener('visibilitychange', hidden);
			window.removeEventListener('blur', clear);
			window.removeEventListener('scroll', scroll, true);
		};
	}, []);

	const pet = () => {
		if (!awake) {
			clearFeedback();
			setAwake(true);
			announce(topicLine ?? GREETING, 4000);
			react('happy', 2200);
			return;
		}
		react('happy', 2200);
		announce('Hehe. That tickles!', 2200);
	};

	const moodRef = useRef(mood);
	moodRef.current = mood;
	const moodLine = useRef(null);
	if (moodLine.current?.mood !== mood) {
		const lines = MOOD_LINES[mood] ?? [GREETING];
		moodLine.current = { mood, text: lines[Math.floor(Math.random() * lines.length)] };
	}
	const line = note ?? hover ?? topicLine ?? moodLine.current.text;
	const dialogueActive = awake && !compactScreen && Boolean(note || hover || companionHovered || companionFocused);
	useEffect(() => {
		if (dialogueActive && !topic && !note && !MOOD_LINES[moodRef.current]) react('speaking', Math.max(2000, Math.min(3000, line.length * 24 + 680)), 2);
		if (!dialogueActive) stopSpeech();
	}, [line, dialogueActive, topic, note, react, stopSpeech]);

	return <>
		<div ref={companion} class="yo-companion" inert={compactScreen || !greetingComplete} aria-hidden={compactScreen || !greetingComplete ? 'true' : undefined} data-greeting-complete={greetingComplete} data-greeting-handoff={greetingHandoff ? 'true' : undefined} data-peeking={peeking ? 'true' : 'false'} data-feedback={note || hover ? 'true' : undefined}
			onAnimationEnd={event => { if (event.animationName === 'yo-companion-arrive') setGreetingHandoff(false); }}
			onPointerEnter={() => setCompanionHovered(true)} onPointerLeave={() => setCompanionHovered(false)}
			onFocusIn={() => setCompanionFocused(true)} onFocusOut={event => { if (!event.currentTarget.contains(event.relatedTarget)) setCompanionFocused(false); }}>
			<div class="yo-companion-bubble" id="home-yo-dialogue" aria-live="off" aria-hidden={!dialogueActive}><YoDialogue text={line} active={dialogueActive} /></div>
			<div class="yo-companion-avatar" data-yo-say={`That's me, ${mascot.name}! Give this little cloud a gentle pat.`}>
				<YoCloud peek={peeking} label={peeking ? `${mascot.name}, Qing's Bot. Hi! Click to say hello.` : `${mascot.name}, Qing Yao's mascot. Pet the little cloud.`} mood={peeking ? 'idle' : mood} focus={Boolean(topic)} quiet={peeking || Boolean(topic) || waitingQuiet || compactScreen} onPet={pet} onVisibilityChange={onVisibilityChange} ariaExpanded={dialogueActive} ariaControls="home-yo-dialogue">
					{peeking && <span class="yo-peek-hi yo-companion-hi" aria-hidden="true">Hi</span>}
				</YoCloud>
			</div>
			{dialogueActive && <button type="button" class="yo-dialogue-close" onClick={tuck} aria-label={`Say bye to ${mascot.name}`} aria-controls="home-yo-dialogue">
				<svg class="yo-bye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
					<g transform="rotate(-12 12 12)">
						<path d="M15.1 11.6V5.8a1.7 1.7 0 0 0-3.4 0v4.8" />
						<path d="M11.7 10.9V3.9a1.7 1.7 0 0 0-3.4 0v7" />
						<path d="M8.3 11.2V6.4a1.7 1.7 0 0 0-3.4 0v8.3" />
						<path d="M15.1 7.8a1.7 1.7 0 0 1 3.4 0v5.9a6.8 6.8 0 0 1-6.8 6.8h-1c-2.4 0-4-.9-5.2-2.1l-2.6-2.6a1.7 1.7 0 0 1 2.4-2.4l2.8 2.7" />
					</g>
				</svg>
				<span class="yo-bye-label" aria-hidden="true">Bye</span>
			</button>}
			<YoActions triggerVisible={dialogueActive} onAction={next => {
				setAwake(true);
				clearTimeout(noteTimer.current);
				setNote(null);
				setPointerHint(null);
				react(next);
			}} />
		</div>
		<span class="sr-only" role="status">{note}</span>
		<YoWelcome onStart={startGreeting} onComplete={completeGreeting} />
	</>;
}
