import { siteConfig } from '@/config/site';
import { homeNavigation } from '@/config/navigation';
import profile from '@/data/profile';
import { publications, repositoryFile, type Publication } from '@/data/publications';

// Files that crawlers and AI agents look for at the site root. They are built
// from the same config and data as the pages, so an address never drifts.

const absolute = (path: string) => new URL(path, siteConfig.url).href;
const link = (label: string, href: string, note: string) => `- [${label}](${href}): ${note}`;

// GitHub Pages answers a directory address with a trailing slash and redirects
// the form without one, so every listed address carries it.
const sections = [...homeNavigation.destinations, homeNavigation.contact];
const sectionAddress = (section: typeof sections[number]) => absolute(`${section.path}/`);

export function robotsTxt() {
	return `# Every page is open to all crawlers and AI agents.
# Overview for AI agents: ${absolute('/llms.txt')}
User-agent: *
Allow: /

Sitemap: ${absolute('/sitemap.xml')}
`;
}

export function sitemapAddresses() {
	return [
		absolute(homeNavigation.path),
		...sections.map(sectionAddress),
		...publications.map(paper => absolute(paper.demo)),
		absolute('/slide/')
	];
}

export function sitemapXml() {
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapAddresses().map(address => `	<url><loc>${address}</loc></url>`).join('\n')}
</urlset>
`;
}

const demoContents: Record<string, string> = {
	CoF: 'abstract, audio samples at 1 and 4 sampling steps, benchmark results and BibTeX',
	RSB: 'abstract, method figures, audio samples and BibTeX'
};

function paperSection(paper: Publication) {
	const links = [
		link('Demo page', absolute(paper.demo), demoContents[paper.slug]),
		...(paper.code ? [
			link('Installation guide', repositoryFile(paper, 'docs/installation.md'), 'start here to set up the code; plain Markdown'),
			link('Inference guide', repositoryFile(paper, 'docs/inference.md'), 'enhance audio with a trained model; plain Markdown'),
			link('Source code', paper.code, 'GitHub repository; its AGENTS.md is written for coding agents')
		] : []),
		...(paper.paper ? [link('Published article', paper.paper, `${paper.venueFull}; full text may need a subscription`)] : []),
		link('Preprint', paper.arxiv, 'arXiv abstract page'),
		link('Preprint as HTML', paper.arxiv.replace('/abs/', '/html/'), 'full text, open access'),
		link('Preprint as PDF', paper.arxiv.replace('/abs/', '/pdf/'), 'full text, open access'),
		...(paper.huggingface ? [link('Models on Hugging Face', paper.huggingface, 'released checkpoints')] : []),
		...(paper.modelscope ? [link('Models on ModelScope', paper.modelscope, 'released checkpoints')] : []),
		...(paper.slug === 'CoF' ? [link('Benchmark results', absolute('/CoF/results.csv'), 'every score on the demo page as CSV')] : [])
	];
	return `## ${paper.title} (${paper.slug})\n\n${paper.tldr}\n\n${links.join('\n')}`;
}

/** The site overview in the format of https://llmstxt.org. */
export function llmsTxt() {
	return [
		`# ${siteConfig.name}`,
		`> ${homeNavigation.description}`,
		'The text of every page is in its static HTML, so reading it takes no JavaScript.',
		`## Pages\n\n${sections.map(section => link(section.label, sectionAddress(section), section.description)).join('\n')}`,
		...publications.map(paperSection),
		`## Profiles\n\n${[
			link('GitHub', profile.contact.github, 'source code of the papers and this site'),
			link('Hugging Face', profile.contact.huggingFace, 'released models'),
			link('ORCID', `https://orcid.org/${profile.contact.orcid}`, 'researcher record')
		].join('\n')}`
	].join('\n\n') + '\n';
}
