import { homeNavigation } from '@/config/navigation';

// History entries contain only lightweight reading state. Copy the nested
// flags so later interactions cannot mutate an earlier entry's snapshot.
const key = 'qing-home.v2';
const routeDestinations = [...homeNavigation.destinations, homeNavigation.contact];
export const homeSections = routeDestinations.map(destination => destination.id);
// Reading views open inside the homepage shell. About Me is the introduction.
const readingSections = homeSections.filter(id => id !== 'about');

export function homeHref(topic) {
	return topic ? '/' + topic : '/';
}

const meta = new Map([
	[homeNavigation.path, [homeNavigation.title, homeNavigation.description]],
	...routeDestinations.map(({ path, title, description }) => [path, [title, description]])
]);

export function homePageMeta(section) {
	const [title, description] = meta.get(homeHref(section));
	// The canonical address. GitHub Pages redirects the form without the slash.
	return { path: section ? `/${section}/` : '/', title, description };
}

export function copyReadingState(value = {}) {
	value = value && typeof value === 'object' ? value : {};
	return { news: value.news === true, abstracts: { ...value.abstracts } };
}

export function readHomeEntry(state) {
	const entry = state?.[key];
	if (!entry || typeof entry.id !== 'string' || typeof entry.path !== 'string') return null;
	if (entry.topic !== null && !readingSections.includes(entry.topic)) return null;
	return {
		id: entry.id,
		path: entry.path,
		topic: entry.topic,
		returnTopic: readingSections.includes(entry.returnTopic) ? entry.returnTopic : 'publications',
		scrollY: Number.isFinite(entry.scrollY) ? Math.max(0, entry.scrollY) : 0,
		focus: typeof entry.focus === 'string' ? entry.focus : null,
		reading: copyReadingState(entry.reading)
	};
}

export function withHomeEntry(state, entry) {
	return {
		...(state && typeof state === 'object' ? state : {}),
		[key]: { ...entry, reading: copyReadingState(entry.reading) }
	};
}
