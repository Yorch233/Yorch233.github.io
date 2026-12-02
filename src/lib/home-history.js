// History entries contain only lightweight reading state. Copy the nested
// flags so later interactions cannot mutate an earlier entry's snapshot.
const key = 'qing-home.v2';
export const homeSections = ['about', 'news', 'publications', 'awards', 'contact'];

export function homeHref(topic) {
	return topic ? '/' + topic : '/';
}

const homeMeta = {
	'': ['Qing Yao | Generative Speech Enhancement', "Qing Yao's personal academic homepage. Research interests include generative speech enhancement, diffusion generative modeling, neural audio codecs, and masked diffusion modeling."],
	about: ['About Me | Qing Yao', 'Meet Qing Yao, a PhD student at Jiangsu University researching generative speech enhancement.'],
	news: ['News | Qing Yao', 'Research updates, publications and awards from Qing Yao.'],
	publications: ['Publications | Qing Yao', 'Papers, demos and code for Qing Yao’s research in generative speech enhancement.'],
	awards: ['Awards | Qing Yao', 'Scholarships and competition awards received by Qing Yao.'],
	contact: ['Contact | Qing Yao', 'Contact Qing Yao at Jiangsu University by email, or find his research profiles on GitHub, Hugging Face and ORCID.']
};

export function homePageMeta(section) {
	const [title, description] = homeMeta[section];
	return { path: homeHref(section), title, description };
}

export function copyReadingState(value = {}) {
	value = value && typeof value === 'object' ? value : {};
	return { news: value.news === true, abstracts: { ...value.abstracts } };
}

export function readHomeEntry(state) {
	const entry = state?.[key];
	if (!entry || typeof entry.id !== 'string' || typeof entry.path !== 'string') return null;
	if (![null, 'news', 'publications', 'awards', 'contact'].includes(entry.topic)) return null;
	return {
		id: entry.id,
		path: entry.path,
		topic: entry.topic,
		returnTopic: ['news', 'publications', 'awards', 'contact'].includes(entry.returnTopic) ? entry.returnTopic : 'publications',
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
