import Icon from './UiIcon.jsx';

const kinds = {
  preprint: { icon: 'arxiv-logo', label: 'arXiv preprint' },
  publication: { icon: 'publication', label: 'Published paper' },
  award: { icon: 'trophy', label: 'Award' },
  research: { icon: 'sparkle', label: 'Research milestone' }
};

export function NewsKind({ item }) {
  const kind = kinds[item.kind] ?? (item.awardId ? kinds.award : kinds.research);
  return <span class="news-kind" role="img" aria-label={kind.label} title={kind.label}><Icon id={kind.icon} /></span>;
}

export function NewsResources({ item, paper }) {
  if (!paper) return null;
  const links = [
    ...(item.kind === 'publication' && paper.paper ? [{ label: 'Paper', href: paper.paper, name: `${paper.slug} published paper`, hint: `Read the published ${paper.slug} paper on IEEE Xplore.`, external: true }] : []),
    ...(paper.arxiv ? [{ label: 'arXiv', href: paper.arxiv, name: `${paper.slug} arXiv preprint`, hint: `Read the ${paper.slug} preprint on arXiv.`, external: true }] : []),
    ...(paper.demo ? [{ label: 'Demo', href: paper.demo, name: `${paper.slug} Demo`, hint: `Explore the ${paper.slug} Demo.`, external: false }] : [])
  ];
  if (!links.length) return null;
  return <div class="news-resources" role="group" aria-label={`${item.headline || paper.slug} resources`}>
    {links.map(link => <a key={link.label} href={link.href} aria-label={link.name} data-yo-say={link.hint}
      target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener' : undefined}>{link.label}</a>)}
  </div>;
}
