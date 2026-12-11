import Icon from '@/components/ui/UiIcon.jsx';
import profile from '@/data/profile';

// One entry may report several awards that arrived together.
/** @param {import('@/data/profile').NewsItem} item */
export const newsAwardIds = item => (Array.isArray(item.awardId) ? item.awardId : item.awardId ? [item.awardId] : []);
/** @param {import('@/data/profile').NewsItem} item @returns {import('@/data/profile').Award[]} */
export const newsAwards = item => newsAwardIds(item).flatMap(id => profile.awards.filter(award => award.id === id));

const kinds = {
  preprint: { icon: 'arxiv-logo', label: 'arXiv preprint' },
  publication: { icon: 'publication', label: 'Published paper' },
  award: { icon: 'trophy', label: 'Award' },
  education: { icon: 'cap', label: 'Education' },
  teaching: { icon: 'people', label: 'Teaching' },
  research: { icon: 'sparkle', label: 'Research milestone' }
};

export function NewsKind({ item }) {
  const kind = kinds[item.kind] ?? (item.awardId ? kinds.award : kinds.research);
  return <span class="news-kind" role="img" aria-label={kind.label} title={kind.label}><Icon id={kind.icon} /></span>;
}

export function AwardCompetition({ item, includeCategory = true }) {
  return <><span class="tip tip-wide" tabIndex={0} data-tip={item.competitionChinese}>{item.competition}</span>{includeCategory && item.category && <> ({item.category})</>}</>;
}

const isInstitutionAward = award => award.kind === 'scholarship' || award.kind === 'honor';
const formatIssuer = issuer => (issuer.startsWith('School of ') ? `the ${issuer}` : issuer);

// Scholarships and university honors share one sentence. Consecutive awards
// from the same issuer share its "from ..." phrase, and the year at the end
// belongs to the last award. Competitions get a sentence each.
function AwardNews({ awards }) {
  const institution = awards.every(isInstitutionAward);
  if (!institution && awards.some(award => award.kind !== awards[0].kind)) {
    return awards.map(award => <AwardNews key={award.id} awards={[award]} />);
  }
  if (institution) {
    const last = awards.at(-1);
    const titles = awards.map((award, index) => {
      const separator = index === 0 ? '' : index === awards.length - 1
        ? (awards.length > 2 ? ', and the ' : ' and the ')
        : ', the ';
      const next = awards[index + 1];
      const showIssuer = award.issuer && award.issuer !== next?.issuer;
      return <>{separator}<a href="/awards" data-yo-say={award.yoHint}>{award.title}</a>{award.kind === 'honor' && ' honor'}{showIssuer && <> from {formatIssuer(award.issuer)}</>}</>;
    });
    return <p>Received the {titles}{last.issuer && <> for {last.date}</>}.</p>;
  }
  return awards.map(award => <p>Received a <span class="accent">{award.title}</span> in <AwardCompetition item={award} />, as {award.role.toLowerCase()} and {award.contribution.toLowerCase()}. <a href="/awards" aria-label={`More about the ${award.date} competition award`} data-yo-say="Want to see what the team built? Take a look at the award details.">More</a></p>);
}

/**
 * @param {object} props
 * @param {import('@/data/profile').NewsItem} props.item
 * @param {import('@/data/profile').Award[]} [props.awards]
 * @param {import('@/data/publications').Publication} [props.paper]
 */
export function NewsEntry({ item, awards = [], paper }) {
  if (awards.length) return <AwardNews awards={awards} />;
  if (item.kind === 'publication' && paper) {
    const title = <em>“{paper.title}”</em>;
    return <p>Our paper {paper.paper
      ? <a href={paper.paper} target="_blank" rel="noopener" data-yo-say={`Read the published ${paper.slug} paper.`}>{title}</a>
      : title} is accepted to {paper.venue}. <a href="/publications" aria-label={`More about ${paper.slug} in Publications`}>More</a></p>;
  }
  return item.html ? <p dangerouslySetInnerHTML={{ __html: item.html }} /> : <p>{item.headline}</p>;
}
