import type { Publication } from '@/data/publications';

export function publicationResources(paper: Publication) {
	return [
		{ href: paper.paper, icon: 'ieee', label: 'IEEE', hint: 'Open the published paper on IEEE Xplore.' },
		{ href: paper.arxiv, icon: 'arxiv-logo', label: 'arXiv', name: 'arXiv preprint', hint: `Read the ${paper.slug} preprint on arXiv.` },
		{ href: paper.code, icon: 'github', label: 'GitHub', name: 'Source code on GitHub', hint: `Take a peek at the open-source ${paper.slug} implementation on GitHub!` },
		{ href: paper.huggingface, icon: 'huggingface', label: 'Hugging Face', name: 'Models on Hugging Face', hint: 'Browse the models on Hugging Face.' },
		{ href: paper.modelscope, icon: 'modelscope', label: 'ModelScope', name: 'Models on ModelScope', hint: 'The models are also on ModelScope.' }
	].filter(item => item.href);
}
