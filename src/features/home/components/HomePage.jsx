import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import YoCloud from '@/features/yo/components/YoCloud.jsx';
import YoWelcome from '@/features/yo/components/YoWelcome.jsx';
import YoDialogue from '@/features/yo/components/YoDialogue.jsx';
import YoActions from '@/features/yo/components/YoActions.jsx';
import { useYoMachine } from '@/features/yo/yo-machine.js';
import { copyReadingState, homeHref, homePageMeta, readHomeEntry, withHomeEntry } from '@/features/home/home-history.js';
import { NewsCard, PapersCard, AwardsCard, ContactCard, Icon } from './HomeCards.jsx';
import AboutMe from './AboutMe.jsx';

const TOPICS = [
	{ id: 'publications', title: 'Publications', line: "Let’s look at Qing's papers, code and demos.", Card: PapersCard },
	{ id: 'about', line: "Come meet Qing and see what he's working on." },
	{ id: 'news', title: 'News', line: "Want to see what Qing's been up to?", Card: NewsCard },
	{ id: 'awards', title: 'Awards', line: "A few highlights from Qing's journey.", Card: AwardsCard },
	{ id: 'contact', title: 'Get in touch', line: "Here's how to reach Qing.", Card: ContactCard }
];
const topicFor = (id) => TOPICS.find((topic) => topic.id === id);
const topicAt = pathname => TOPICS.find(topic => homeHref(topic.id) === pathname)?.id ?? null;
const currentPath = () => location.pathname + location.hash;
const COMPACT_SCREEN = '(max-width: 960px)';
const focusSelector = element => {
	if (!(element instanceof HTMLElement)) return null;
	if (element.matches('.toplink[href]') && location.hash !== '#main-content' && document.querySelector('.home-hero')) return `.toplink[href="${CSS.escape(element.getAttribute('href'))}"]`;
	if (!element.closest('.home-main')) return null;
	const paper = element.closest('[data-paper]');
	if (paper && element.matches('.pub-abstract-toggle')) return `[data-paper="${CSS.escape(paper.dataset.paper)}"] .pub-abstract-toggle`;
	if (element.matches('.news-toggle')) return '.news-toggle';
	if (element.id === 'section-heading' || element.matches('.hero-name')) return element.id ? '#section-heading' : '.hero-name';
	if (element.matches('a[href]')) return `.home-main a[href="${CSS.escape(element.getAttribute('href'))}"]`;
	return null;
};
const GREETING = "I'm Yo, Qing's Bot. Let's meet Qing!";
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

export default function HomePage({ initialSection = '' }) {
	const [topic, setTopic] = useState(initialSection === 'about' ? null : initialSection || null);
	const [section, setSection] = useState(initialSection);
	const [readingState, setReadingState] = useState(() => copyReadingState());
	const readingRef = useRef(readingState);
	const entries = useRef(new Map());
	const currentEntry = useRef(null);
	const entrySequence = useRef(0);
	const lastAdopted = useRef('');
	const restoreFrame = useRef(0);
	const restoring = useRef(false);
	const restoreToken = useRef(0);
	const updateReading = useCallback(update => {
		const next = copyReadingState(update(readingRef.current));
		readingRef.current = next;
		if (currentEntry.current) currentEntry.current.reading = copyReadingState(next);
		setReadingState(next);
	}, []);
	const [pointerHint, setPointerHint] = useState(null);
	const [focusHint, setFocusHint] = useState(null);
	const [note, setNote] = useState(null);
	const [companionHovered, setCompanionHovered] = useState(false);
	const [companionFocused, setCompanionFocused] = useState(false);
	const [awake, setAwake] = useState(false);
	const [greetingComplete, setGreetingComplete] = useState(false);
	const startGreeting = useCallback(() => setGreetingComplete(false), []);
	const completeGreeting = useCallback(() => setGreetingComplete(true), []);
	const [compactScreen, setCompactScreen] = useState(false);
	const awakeRef = useRef(false);
	awakeRef.current = awake;
	const peeking = !awake;
	const companion = useRef(null);
	const { mood, acting, react, reset, stopSpeech, waitingQuiet, onVisibilityChange } = useYoMachine({ reading: Boolean(topic), hidden: compactScreen, attentive: !compactScreen && (Boolean(pointerHint ?? focusHint) || companionHovered || companionFocused) });
	// A requested animation keeps its line in the bubble until it ends; only
	// direct feedback (a note) may cut in. Content hints wait for the next one.
	const hover = awake && !acting ? pointerHint ?? focusHint : null;
	const noteTimer = useRef(0);
	const heading = useRef(null);
	const focusNext = useRef(false);
	const returnTopic = useRef('publications');
	const focusFrame = useRef(0);
	const hintPointer = useRef(null);
	useEffect(() => {
		const media = matchMedia(COMPACT_SCREEN);
		const update = () => setCompactScreen(media.matches);
		update();
		media.addEventListener('change', update);
		return () => media.removeEventListener('change', update);
	}, []);

	const clearFeedback = useCallback(() => {
		clearTimeout(noteTimer.current);
		setNote(null);
		setPointerHint(null);
		setFocusHint(null);
		reset();
	}, [reset]);
	const tuck = useCallback(() => {
		setAwake(false);
		setCompanionHovered(false);
		setCompanionFocused(false);
		clearFeedback();
		companion.current?.querySelector('.yo-cloud')?.focus({ preventScroll: true });
	}, [clearFeedback]);
	useEffect(() => {
		// Escape closes one layer only. An open action menu owns it and returns
		// focus to Yo; both handlers live on document, where stopPropagation in
		// the menu cannot reach this listener, so check the menu explicitly.
		const escape = event => { if (event.key === 'Escape' && awake && !document.querySelector('dialog[open], .yo-actions-panel:not([hidden])')) tuck(); };
		document.addEventListener('keydown', escape);
		return () => document.removeEventListener('keydown', escape);
	}, [awake, tuck]);
	const announce = useCallback((text, duration = 2400) => {
		clearTimeout(noteTimer.current);
		setNote(text);
		noteTimer.current = setTimeout(() => setNote(null), duration);
	}, []);
	const cancelRestore = useCallback(() => {
		restoreToken.current += 1;
		cancelAnimationFrame(restoreFrame.current);
		restoring.current = false;
	}, []);
	const saveCurrent = useCallback(() => {
		const entry = currentEntry.current;
		if (!entry || restoring.current) return;
		entry.scrollY = window.scrollY;
		entry.reading = copyReadingState(readingRef.current);
		entry.focus = focusSelector(document.activeElement) ?? entry.focus;
		// A popstate already points to the destination entry. Only replace
		// state while the browser still points to the entry being saved.
		if (readHomeEntry(history.state)?.id === entry.id) history.replaceState(withHomeEntry(history.state, entry), '');
	}, []);
	const focusEntry = useCallback((entry, fallback = true) => {
		let target = entry.focus ? document.querySelector(entry.focus) : null;
		if (!target?.getClientRects().length || target.closest('[hidden], [inert]')) {
			if (!fallback) return;
			if (entry.topic) target = heading.current;
			else target = document.querySelector('.hero-name');
		}
		target?.focus({ preventScroll: true });
	}, []);
	const restoreEntry = useCallback((entry, focus = true) => {
		cancelRestore();
		cancelAnimationFrame(focusFrame.current);
		clearFeedback();
		restoring.current = true;
		focusNext.current = false;
		currentEntry.current = entry;
		entries.current.set(entry.id, entry);
		readingRef.current = copyReadingState(entry.reading);
		setReadingState(readingRef.current);
		setTopic(entry.topic);
		setSection(topicAt(location.pathname) ?? '');
		if (entry.topic) returnTopic.current = entry.topic;
		const token = restoreToken.current;
		const started = performance.now();
		const settle = () => {
			if (restoreToken.current !== token) return;
			const maximum = document.documentElement.scrollHeight - window.innerHeight;
			if (maximum + 1 >= entry.scrollY || performance.now() - started >= 1500) {
				window.scrollTo({ top: entry.scrollY, behavior: 'instant' });
				if (focus) focusEntry(entry, !matchMedia(COMPACT_SCREEN).matches);
				restoring.current = false;
				return;
			}
			restoreFrame.current = requestAnimationFrame(settle);
		};
		// Preact commits the selected card and its controlled expansions before
		// these frames. Wait for reachable height instead of accepting a clamp.
		restoreFrame.current = requestAnimationFrame(() => {
			restoreFrame.current = requestAnimationFrame(settle);
		});
	}, [cancelRestore, clearFeedback, focusEntry]);
	const open = useCallback((id, writeHistory = true, focus = true, landing = null) => {
		const destination = topicFor(id)?.id ?? null;
		const next = destination === 'about' ? null : destination;
		if (!restoring.current) saveCurrent();
		cancelRestore();
		clearFeedback();
		focusNext.current = focus;
		if (next) returnTopic.current = next;
		const url = new URL(homeHref(destination), location.origin);
		url.search = location.search;
		const changed = writeHistory && location.href !== url.href;
		if (changed || !currentEntry.current) {
			// Save a requested focus landing so history restores it. Compact
			// pointer navigation leaves the entry without a heading landing.
			const focused = !focus ? null
				: landing === 'return' ? `.toplink[href="${homeHref(returnTopic.current)}"]`
					: next ? '#section-heading' : '.hero-name';
			const entry = {
				id: `${performance.timeOrigin}-${++entrySequence.current}`,
				path: writeHistory ? url.pathname : currentPath(),
				topic: next,
				returnTopic: returnTopic.current,
				scrollY: 0,
				focus: focused,
				reading: copyReadingState(readingRef.current)
			};
			if (changed) history.pushState(withHomeEntry(history.state, entry), '', url.href);
			else history.replaceState(withHomeEntry(history.state, entry), '');
			currentEntry.current = entry;
			entries.current.set(entry.id, entry);
		} else {
			currentEntry.current.scrollY = 0;
			currentEntry.current.focus = null;
		}
		lastAdopted.current = currentEntry.current.id + '|' + currentPath();
		setTopic(next);
		setSection(destination ?? '');
		cancelAnimationFrame(focusFrame.current);
		if (writeHistory || focus || next) {
			restoring.current = true;
			focusFrame.current = requestAnimationFrame(() => {
				window.scrollTo({ top: 0, behavior: 'instant' });
				if (focus) focusEntry(currentEntry.current);
				restoring.current = false;
			});
		}
	}, [cancelRestore, clearFeedback, focusEntry, saveCurrent]);

	useEffect(() => {
		const previousRestoration = history.scrollRestoration;
		history.scrollRestoration = 'manual';
		const adopt = (focus = true) => {
			const path = location.pathname.replace(/\/$/, '');
			const destination = topicAt(path);
			if (destination && path !== location.pathname) {
				history.replaceState(history.state, '', path + location.search + location.hash);
			}
			const current = currentPath();
			const saved = readHomeEntry(history.state);
			const signature = (saved?.id ?? '') + '|' + current;
			if (signature === lastAdopted.current) return;
			const entry = (saved && entries.current.get(saved.id)) ?? saved;
			if (entry && entry.path === current) {
				lastAdopted.current = signature;
				restoreEntry(entry, focus);
			} else if (location.hash === '#main-content') {
				// The native skip link keeps the current section. It still needs
				// a distinct entry so Back can restore that section after leaving.
				cancelRestore();
				const skipped = {
					id: `${performance.timeOrigin}-${++entrySequence.current}`,
					path: current, topic: destination === 'about' ? null : destination,
					returnTopic: returnTopic.current, scrollY: window.scrollY,
					focus: '#main-content', reading: copyReadingState(readingRef.current)
				};
				currentEntry.current = skipped;
				entries.current.set(skipped.id, skipped);
				history.replaceState(withHomeEntry(history.state, skipped), '');
				lastAdopted.current = skipped.id + '|' + current;
			} else {
				// A native hash change creates an entry too, but must not push a
				// second one. Give it its own snapshot rather than reusing a key.
				currentEntry.current = null;
				open(destination, false, focus);
			}
		};
		const onHistory = () => adopt();
		const navigate = event => {
			if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const link = event.target.closest?.('a');
			if (!link || link.target || link.hasAttribute('download')) return;
			if (link.origin !== location.origin || link.hash) return;
			const id = topicAt(link.pathname);
			const homeLink = link.matches('.brand, .home-reading-close');
			if (!homeLink && !id) return;
			event.preventDefault();
			// A keyboard or assistive-technology click has no click count.
			const focus = event.detail === 0 || !matchMedia(COMPACT_SCREEN).matches;
			open(homeLink ? null : id, true, focus, link.matches('.home-reading-close') ? 'return' : null);
		};
		const scroll = () => {
			if (!restoring.current && currentEntry.current?.path === currentPath()) currentEntry.current.scrollY = window.scrollY;
		};
		const focusChanged = event => {
			if (restoring.current || !currentEntry.current) return;
			const selector = focusSelector(event.target);
			if (selector) currentEntry.current.focus = selector;
		};
		const interrupt = () => {
			cancelRestore();
			cancelAnimationFrame(focusFrame.current);
		};
		adopt(false);
		window.addEventListener('hashchange', onHistory);
		window.addEventListener('popstate', onHistory);
		window.addEventListener('scroll', scroll, { passive: true });
		window.addEventListener('pagehide', saveCurrent);
		document.addEventListener('focusin', focusChanged);
		document.addEventListener('click', navigate);
		const interruptions = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
		interruptions.forEach(type => document.addEventListener(type, interrupt, { passive: true }));
		document.documentElement.classList.add('home-hydrated');
		return () => {
			document.documentElement.classList.remove('home-hydrated');
			history.scrollRestoration = previousRestoration;
			window.removeEventListener('hashchange', onHistory);
			window.removeEventListener('popstate', onHistory);
			window.removeEventListener('scroll', scroll);
			window.removeEventListener('pagehide', saveCurrent);
			document.removeEventListener('focusin', focusChanged);
			document.removeEventListener('click', navigate);
			interruptions.forEach(type => document.removeEventListener(type, interrupt));
			clearTimeout(noteTimer.current);
			cancelRestore();
			cancelAnimationFrame(focusFrame.current);
		};
	}, [cancelRestore, open, restoreEntry, saveCurrent]);

	useEffect(() => {
		document.querySelectorAll('.toplink').forEach((link) => {
			if (link.getAttribute('href') === homeHref(topic ?? 'about')) link.setAttribute('aria-current', 'location');
			else link.removeAttribute('aria-current');
		});
		if (topic && focusNext.current) heading.current?.focus({ preventScroll: true });
		focusNext.current = false;
	}, [topic]);

	useEffect(() => {
		const meta = homePageMeta(section);
		const canonical = document.querySelector('link[rel="canonical"]');
		const url = new URL(meta.path, canonical.href).href;
		document.title = meta.title;
		canonical.href = url;
		document.querySelector('meta[property="og:url"]').content = url;
		document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(tag => { tag.content = meta.title; });
		document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(tag => { tag.content = meta.description; });
	}, [section]);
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
		// The bubble sizes itself to the hint it shows, so it must never answer
		// "what is under the pointer?". Otherwise a pointer resting in its box
		// alternates the hint on every typed character and never settles.
		// Look through it at the content beneath.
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
		// Chromium can skip the companion's own pointerenter when the pointer
		// lands on a bubble that just appeared beneath it. Its hover state then
		// follows the CSS :hover that already reveals the bubble.
		const hovered = () => setCompanionHovered(Boolean(companion.current?.matches(':hover')));
		const scroll = () => {
			cancelAnimationFrame(scrollFrame);
			scrollFrame = requestAnimationFrame(refresh);
		};
		// Expanded content and copy feedback can change while a pointer stays still.
		const observer = new MutationObserver(refresh);
		observer.observe(document.querySelector('.layout'), { subtree: true, childList: true, attributes: true, attributeFilter: ['data-yo-say'] });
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
			announce(topicFor(topic)?.line ?? GREETING, 4000);
			react('happy', 2200);
			return;
		}
		react('happy', 2200);
		announce('Hehe. That tickles!', 2200);
	};
	const selected = topicFor(topic);
	const Card = selected?.Card;
	// Dialogue changes can start speech; mood changes alone must not restart it.
	const moodRef = useRef(mood);
	moodRef.current = mood;
	// Each mood draws one random line on entry and keeps it for the whole state.
	const moodLine = useRef(null);
	if (moodLine.current?.mood !== mood) {
		const lines = MOOD_LINES[mood] ?? [GREETING];
		moodLine.current = { mood, text: lines[Math.floor(Math.random() * lines.length)] };
	}
	const line = note ?? hover ?? selected?.line ?? moodLine.current.text;
	const dialogueActive = awake && !compactScreen && Boolean(note || hover || companionHovered || companionFocused);
	useEffect(() => {
		if (dialogueActive && !topic && !note && !MOOD_LINES[moodRef.current]) react('speaking', Math.max(2000, Math.min(3000, line.length * 24 + 680)), 2);
		if (!dialogueActive) stopSpeech();
	}, [line, dialogueActive, topic, note, react, stopSpeech]);

	return <>
		<div class="home-main" data-view={selected ? 'section' : 'home'}>
			{selected ? <>
				<article class="home-reading-card" aria-labelledby="section-heading" key={topic} data-yo-say={selected.line}>
					<header class="home-reading-card-head">
						<div class="home-reading-card-heading"><h2 id="section-heading" ref={heading} tabIndex={-1}>{selected.title}</h2></div>
						<a class="home-reading-close" href="/" data-yo-say="Back to Qing's introduction. I'll come along!"><Icon id="arrow-left" />Home</a>
					</header>
					<div class="card-body" role="region" aria-label={selected.title}>{Card && <Card expanded={readingState.news} onExpandedChange={news => updateReading(current => ({ ...current, news }))}
							abstracts={readingState.abstracts} onAbstractChange={(slug, expanded) => updateReading(current => ({ ...current, abstracts: { ...current.abstracts, [slug]: expanded } }))} />}</div>
				</article>
			</> : <div class="home-overview">
				<section class="home-about" aria-label="About Me"><AboutMe /></section>
			</div>}
		</div>
		<div ref={companion} class="yo-companion" inert={compactScreen || !greetingComplete} aria-hidden={compactScreen || !greetingComplete ? 'true' : undefined} data-greeting-complete={greetingComplete} data-peeking={peeking ? 'true' : 'false'} data-feedback={note || hover ? 'true' : undefined}
			onPointerEnter={() => setCompanionHovered(true)} onPointerLeave={() => setCompanionHovered(false)}
			onFocusIn={() => setCompanionFocused(true)} onFocusOut={event => { if (!event.currentTarget.contains(event.relatedTarget)) setCompanionFocused(false); }}>
			<div class="yo-companion-bubble" id="home-yo-dialogue" aria-live="off" aria-hidden={!dialogueActive}><YoDialogue text={line} active={dialogueActive} /></div>
			<div class="yo-companion-avatar" data-yo-say="That's me, Yo! Give this little cloud a gentle pat.">
				<YoCloud peek={peeking} label={peeking ? "Yo, Qing's Bot. Hi! Click to say hello." : "Yo, Qing Yao's mascot. Pet the little cloud."} mood={peeking ? 'idle' : mood} focus={Boolean(topic)} quiet={peeking || Boolean(topic) || waitingQuiet || compactScreen} onPet={pet} onVisibilityChange={onVisibilityChange} ariaExpanded={dialogueActive} ariaControls="home-yo-dialogue">
					{peeking && <span class="yo-peek-hi yo-companion-hi" aria-hidden="true">Hi</span>}
				</YoCloud>
			</div>
			{dialogueActive && <button type="button" class="yo-dialogue-close" onClick={tuck} aria-label="Say bye to Yo" aria-controls="home-yo-dialogue">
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
