import Icon from '@/components/ui/UiIcon.jsx';

const kinds = {
  preprint: { icon: 'arxiv-logo', label: 'arXiv preprint' },
  publication: { icon: 'publication', label: 'Published paper' },
  award: { icon: 'trophy', label: 'Award' },
  education: { icon: 'cap', label: 'Education' },
  research: { icon: 'sparkle', label: 'Research milestone' }
};

export function NewsKind({ item }) {
  const kind = kinds[item.kind] ?? (item.awardId ? kinds.award : kinds.research);
  return <span class="news-kind" role="img" aria-label={kind.label} title={kind.label}><Icon id={kind.icon} /></span>;
}

export function AwardCompetition({ item, includeCategory = true }) {
  return <><span class="tip tip-wide" tabIndex={0} data-tip={item.competitionChinese}>{item.competition}</span>{includeCategory && item.category && <> ({item.category})</>}</>;
}

function AwardNews({ award }) {
  if (award.kind === 'scholarship') {
    return <p>Received the <a href="/awards" data-yo-say={award.yoHint}>{award.title}</a>{award.issuer && <> from {award.issuer} for {award.date}</>}.</p>;
  }
  return <p>Received a <span class="accent">{award.title}</span> in <AwardCompetition item={award} />, as {award.role.toLowerCase()} and {award.contribution.toLowerCase()}. <a href="/awards" aria-label={`More about the ${award.date} competition award`} data-yo-say="Want to see what the team built? Take a look at the award details.">More</a></p>;
}

export function NewsEntry({ item, award, paper }) {
  if (award) return <AwardNews award={award} />;
  if (item.kind === 'publication' && paper) {
    const title = <em>“{paper.title}”</em>;
    return <p>Our paper {paper.paper
      ? <a href={paper.paper} target="_blank" rel="noopener" data-yo-say={`Read the published ${paper.slug} paper.`}>{title}</a>
      : title} is accepted to {paper.venue}. <a href="/publications" aria-label={`More about ${paper.slug} in Publications`}>More</a></p>;
  }
  return item.html ? <p dangerouslySetInnerHTML={{ __html: item.html }} /> : <p>{item.headline}</p>;
}
