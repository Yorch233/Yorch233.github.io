// The homepage destinations in navigation order. Each one is also a standalone
// route (`src/pages/[section].astro`), a history topic, and a page with its own
// title and description. Narration copy stays with the header that speaks it.
// Ids of the navigation artwork in features/home/home-nav-icons.js.
export type HomeNavIconId = 'user' | 'news' | 'file' | 'cap' | 'trophy' | 'mail';

export interface HomeDestination {
	id: string;
	path: string;
	label: string;
	icon: HomeNavIconId;
	title: string;
	description: string;
}

export const homeNavigation = {
	path: '/',
	title: 'Qing Yao | Generative Speech Enhancement',
	description: "Qing Yao's personal academic homepage. Research interests include generative speech enhancement, diffusion generative modeling, neural audio codecs, and masked diffusion modeling.",
	destinations: [
		{
			id: 'about',
			path: '/about',
			label: 'About Me',
			icon: 'user',
			title: 'About Me | Qing Yao',
			description: 'Meet Qing Yao, a PhD student at Jiangsu University researching generative speech enhancement.'
		},
		{
			id: 'news',
			path: '/news',
			label: 'News',
			icon: 'news',
			title: 'News | Qing Yao',
			description: 'Research updates, publications and awards from Qing Yao.'
		},
		{
			id: 'publications',
			path: '/publications',
			label: 'Publications',
			icon: 'file',
			title: 'Publications | Qing Yao',
			description: 'Papers, demos and code for Qing Yao’s research in generative speech enhancement.'
		},
		{
			id: 'experience',
			path: '/experience',
			label: 'Experience',
			icon: 'cap',
			title: 'Experience | Qing Yao',
			description: 'Funded research projects and teaching experience of Qing Yao at Jiangsu University.'
		},
		{
			id: 'awards',
			path: '/awards',
			label: 'Awards',
			icon: 'trophy',
			title: 'Awards | Qing Yao',
			description: 'Scholarships, competition awards and honors received by Qing Yao.'
		}
	],
	contact: {
		id: 'contact',
		path: '/contact',
		label: 'Contact',
		icon: 'mail',
		title: 'Contact | Qing Yao',
		description: 'Contact Qing Yao at Jiangsu University by email, or find his research profiles on GitHub, Hugging Face and ORCID.'
	}
} satisfies {
	path: string;
	title: string;
	description: string;
	destinations: HomeDestination[];
	contact: HomeDestination;
};
