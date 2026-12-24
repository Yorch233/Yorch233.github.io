import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { copyReadingState, homeHref, homePageMeta, readHomeEntry, withHomeEntry } from '@/features/home/home-history.js';
import AboutMe from './AboutMe.jsx';

const TOPICS = [
	{ id: 'publications', title: 'Publications', line: "Let’s look at Qing's papers, code and demos.", card: 'PapersCard' },
	{ id: 'about', line: "Come meet Qing and see what he's working on." },
	{ id: 'news', title: 'News', line: "Want to see what Qing's been up to?", card: 'NewsCard' },
	{ id: 'experience', title: 'Experience', line: "Here's Qing's research projects and teaching experience.", card: 'ExperienceCard' },
	{ id: 'awards', title: 'Awards', line: "A few highlights from Qing's journey.", card: 'AwardsCard' },
	{ id: 'contact', title: 'Get in touch', line: "Here's how to reach Qing.", card: 'ContactCard' }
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

let cardsModule = null;
let cardsPromise = null;
const loadCards = () => {
	if (cardsModule) return Promise.resolve(cardsModule);
	return (cardsPromise ??= import('./HomeCards.jsx').then(mod => {
		cardsModule = mod;
		return mod;
	}));
};

let yoModule = null;
let yoPromise = null;
const loadYo = () => {
	if (yoModule) return Promise.resolve(yoModule);
	return (yoPromise ??= import('@/features/yo/components/YoStage.jsx').then(mod => {
		yoModule = mod.default;
		return yoModule;
	}));
};

const loadContactDialog = () => import('./ContactDialog.jsx');

function ArrowLeftIcon() {
	return <svg class="ui-icon icon " viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-icon="arrow-left" data-state="auto">
		<g class="ui-icon__line"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></g></g>
		<g class="ui-icon__filled"><path fill="none" stroke="var(--ui-icon-secondary)" stroke-width="2.4" stroke-linecap="round" data-icon-tone="secondary" d="M19 12H7.5" /><path fill="currentColor" d="m4.2 12 7.2-6.8v13.6Z" /></g>
	</svg>;
}

export default function HomePage({ initialSection = '' }) {
	const [topic, setTopic] = useState(initialSection === 'about' ? null : initialSection || null);
	const [section, setSection] = useState(initialSection);
	const [cards, setCards] = useState(() => cardsModule);
	const [YoStage, setYoStage] = useState(() => yoModule);
	const [dialog, setDialog] = useState(null);
	const dialogRequest = useRef(0);
	const [readingState, setReadingState] = useState(() => copyReadingState());
	const readingRef = useRef(readingState);
	const entries = useRef(new Map());
	const currentEntry = useRef(null);
	const entrySequence = useRef(0);
	const lastAdopted = useRef('');
	const restoreFrame = useRef(0);
	const restoring = useRef(false);
	const restoreToken = useRef(0);
	const [clearSignal, setClearSignal] = useState(0);
	const clearFeedback = useCallback(() => setClearSignal(value => value + 1), []);
	const updateReading = useCallback(update => {
		const next = copyReadingState(update(readingRef.current));
		readingRef.current = next;
		if (currentEntry.current) currentEntry.current.reading = copyReadingState(next);
		setReadingState(next);
	}, []);
	const [compactScreen, setCompactScreen] = useState(false);
	const heading = useRef(null);
	const focusNext = useRef(false);
	const returnTopic = useRef('publications');
	const focusFrame = useRef(0);

	useEffect(() => {
		const media = matchMedia(COMPACT_SCREEN);
		let active = true;
		const sync = () => {
			setCompactScreen(media.matches);
			if (!media.matches && !yoModule) {
				loadYo().then(component => { if (active) setYoStage(() => component); });
			}
		};
		sync();
		media.addEventListener('change', sync);
		return () => { active = false; media.removeEventListener('change', sync); };
	}, []);

	useEffect(() => {
		if (!topic || cards) return;
		let active = true;
		loadCards().then(mod => { if (active) setCards(mod); });
		return () => { active = false; };
	}, [topic, cards]);

	// Only the latest activation may present a modal, even if imports finish out of order.
	const openDialog = useCallback(async (trigger, load, paper, fallback) => {
		const request = ++dialogRequest.current;
		try {
			const { default: Dialog } = await load();
			if (request === dialogRequest.current && trigger.isConnected) setDialog({ Dialog, trigger, paper });
		} catch {
			if (request === dialogRequest.current && trigger.isConnected) fallback();
		}
	}, []);

	// Prefetch reading cards on navigation intent or browser idle so switching
	// from About Me answers within the same frame.
	useEffect(() => {
		let active = true;
		let idle = 0;
		const prefetchCards = () => { if (!cardsModule) loadCards().then(mod => { if (active) setCards(mod); }); };
		const prefetchContact = () => loadContactDialog().catch(() => {});
		const onIntent = event => {
			if (event.target?.closest?.('.contact-trigger')) prefetchContact();
			else if (event.target?.closest?.('.toplink[href]')) prefetchCards();
		};
		const scheduleIdle = () => {
			if (cardsModule) return;
			if (typeof requestIdleCallback === 'function') idle = requestIdleCallback(prefetchCards, { timeout: 1200 });
			else idle = setTimeout(prefetchCards, 400);
		};
		const topbar = document.querySelector('.topbar');
		topbar?.addEventListener('pointerenter', onIntent, { capture: true, passive: true });
		topbar?.addEventListener('focusin', onIntent);
		if (!cards) {
			if (document.documentElement.classList.contains('is-revealed')) scheduleIdle();
			else window.addEventListener('page:ready', scheduleIdle, { once: true });
		}
		return () => {
			active = false;
			if (idle) (typeof cancelIdleCallback === 'function' ? cancelIdleCallback : clearTimeout)(idle);
			topbar?.removeEventListener('pointerenter', onIntent, true);
			topbar?.removeEventListener('focusin', onIntent);
			window.removeEventListener('page:ready', scheduleIdle);
		};
	}, [cards]);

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
		if (entry.topic) {
			returnTopic.current = entry.topic;
			loadCards().then(setCards);
		}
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
		dialogRequest.current++;
		setDialog(null);
		const destination = topicFor(id)?.id ?? null;
		const next = destination === 'about' ? null : destination;
		if (!restoring.current) saveCurrent();
		cancelRestore();
		clearFeedback();
		focusNext.current = focus;
		if (next) {
			returnTopic.current = next;
			loadCards().then(setCards);
		}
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
				currentEntry.current = null;
				open(destination, false, focus);
			}
		};
		const onHistory = () => adopt();
		const navigate = event => {
			if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const link = event.target.closest?.('a');
			if (!link || link.target || link.hasAttribute('download')) return;
			if (link.matches('.contact-trigger')) {
				event.preventDefault();
				openDialog(link, loadContactDialog, null, () => location.assign(link.href));
				return;
			}
			if (link.origin !== location.origin || link.hash) return;
			const id = topicAt(link.pathname);
			const homeLink = link.matches('.brand, .home-reading-close');
			if (!homeLink && !id) return;
			event.preventDefault();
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
		return () => {
			history.scrollRestoration = previousRestoration;
			window.removeEventListener('hashchange', onHistory);
			window.removeEventListener('popstate', onHistory);
			window.removeEventListener('scroll', scroll);
			window.removeEventListener('pagehide', saveCurrent);
			document.removeEventListener('focusin', focusChanged);
			document.removeEventListener('click', navigate);
			interruptions.forEach(type => document.removeEventListener(type, interrupt));
			cancelRestore();
			cancelAnimationFrame(focusFrame.current);
		};
	}, [cancelRestore, open, openDialog, restoreEntry, saveCurrent]);

	// Keep the static fallback visible on direct reading routes until the
	// dynamic card chunk resolves, then switch over cleanly without a blank frame.
	const hydrated = !topic || Boolean(cards);
	useEffect(() => {
		if (!hydrated) return;
		document.documentElement.classList.add('home-hydrated');
	}, [hydrated]);
	useEffect(() => () => document.documentElement.classList.remove('home-hydrated'), []);

	useEffect(() => {
		document.querySelectorAll('.toplink').forEach((link) => {
			if (link.getAttribute('href') === homeHref(topic ?? 'about')) link.setAttribute('aria-current', 'location');
			else link.removeAttribute('aria-current');
		});
		const contactLink = document.querySelector('.contact-trigger');
		if (contactLink) {
			if (topic === 'contact') contactLink.setAttribute('aria-current', 'page');
			else contactLink.removeAttribute('aria-current');
		}
		if (topic && focusNext.current && heading.current) {
			heading.current.focus({ preventScroll: true });
			focusNext.current = false;
		} else if (!topic) {
			focusNext.current = false;
		}
	}, [topic, cards]);

	useEffect(() => {
		const trigger = document.querySelector('.contact-trigger');
		if (trigger) trigger.setAttribute('aria-expanded', dialog && !dialog.paper ? 'true' : 'false');
	}, [dialog]);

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

	const selected = topicFor(topic);
	const Card = selected?.card && cards ? cards[selected.card] : null;

	return <>
		<div class="home-main" data-view={selected ? 'section' : 'home'}>
			{selected ? <>
				<article class="home-reading-card" aria-labelledby="section-heading" key={topic} data-yo-say={selected.line}>
					<header class="home-reading-card-head">
						<div class="home-reading-card-heading"><h2 id="section-heading" ref={heading} tabIndex={-1}>{selected.title}</h2></div>
						<a class="home-reading-close" href="/" data-yo-say="Back to Qing's introduction. I'll come along!"><ArrowLeftIcon />Home</a>
					</header>
					<div class="card-body" role="region" aria-label={selected.title}>{Card && <Card openDialog={openDialog} expanded={readingState.news} onExpandedChange={news => updateReading(current => ({ ...current, news }))}
							abstracts={readingState.abstracts} onAbstractChange={(slug, expanded) => updateReading(current => ({ ...current, abstracts: { ...current.abstracts, [slug]: expanded } }))} />}</div>
				</article>
			</> : <div class="home-overview">
				<section class="home-about" aria-label="About Me"><AboutMe /></section>
			</div>}
		</div>
		{YoStage && <YoStage topic={topic} topicLine={selected?.line} compactScreen={compactScreen} clearSignal={clearSignal} />}
		{dialog && <dialog.Dialog trigger={dialog.trigger} paper={dialog.paper} onClose={() => setDialog(null)} />}
	</>;
}
