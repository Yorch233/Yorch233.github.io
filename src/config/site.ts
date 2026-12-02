// Site identity shared by astro.config.mjs, the document head, and social cards.
export const siteConfig = {
	url: 'https://yorch233.me',
	name: 'Qing Yao',
	lang: 'en',
	description: 'Qing Yao — diffusion-based generative modeling and speech enhancement.',
	// Page branding and browser icons share Qing's cartoon portrait.
	logo: {
		nav: '/logo/qing-avatar-128.png?v=20261017-circle',
		favicon: '/logo/qing-avatar.svg?v=20261017-circle',
		touchIcon: '/logo/qing-avatar-180.png?v=20261017-circle'
	}
} as const;
