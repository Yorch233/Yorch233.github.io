import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import profile, { awardGroups, summarizeHonorAwards } from '@/data/profile';
import { mascot } from '@/data/mascot';
import { publicationResources } from '../publication-resources';
import { publications } from '@/data/publications';
import UiIcon from '@/components/ui/UiIcon.jsx';
import Collapse from '@/components/ui/Collapse.jsx';
import Timeline from './Timeline.jsx';
import { AwardCompetition, NewsEntry, NewsKind, newsAwardIds, newsAwards } from './NewsDetails.jsx';
import DemoLink from './DemoLink.jsx';
import ScholarshipMark from './ScholarshipMark.jsx';
import AwardTitle from './AwardTitles.jsx';
import { COLLAPSE_DURATION, COLLAPSE_EASING, measureNaturalHeight, prefersReducedMotion } from '@/lib/collapse-motion.js';
import { mountContactSpecks } from '@/features/home/contact-specks.js';

export const Icon = UiIcon;
const paperHints = {
	RSB: 'RSB aims to make speech clearer while keeping it close to the original and natural to hear. It also works on the mistakes that can pile up over several sampling steps.',
	CoF: 'CoF gives diffusion and flow models extra training on the paths they generate themselves. The idea is to help them handle the states they meet when you actually use them.'
};
export function NewsCard({ expanded: all = false, onExpandedChange: setAll = () => {} } = {}) {
	const timelineId = useId();
	const listRef = useRef(null);
	const sweepRef = useRef(null);
	const pendingRef = useRef(null);
	const [closing, setClosing] = useState(false);
	const showingAll = all || closing;
	const items = (showingAll ? profile.news : profile.news.slice(0, 4)).map(item => {
		const awards = newsAwards(item);
		const paper = item.paperSlug ? publications.find(entry => entry.slug === item.paperSlug) : null;
		return { ...item, id: newsAwardIds(item).join('+') || undefined, date: item.date ?? awards[0]?.date, awards, paper, yoHint: item.yoHint || awards[0]?.yoHint };
	});
	useEffect(() => () => {
		sweepRef.current?.cancel();
		sweepRef.current = null;
	}, []);
	const toggle = () => {
		const wrapper = listRef.current;
		if (!wrapper) {
			setAll(!all);
			return;
		}
		if (prefersReducedMotion()) {
			setClosing(false);
			setAll(!all);
			return;
		}
		// Capture the live height before Preact swaps the item set; the layout
		// effect below runs once the new list is in the DOM.
		pendingRef.current = { close: all, from: wrapper.getBoundingClientRect().height };
		if (all) {
			setClosing(true);
			setAll(false);
		} else {
			setAll(true);
		}
	};
	// One shared spring sweeps the timeline between the four latest items and
	// the full list. The extra items stay mounted while the list collapses,
	// then render out once the list reaches the four-item height.
	useLayoutEffect(() => {
		const pending = pendingRef.current;
		pendingRef.current = null;
		const wrapper = listRef.current;
		if (!pending || !wrapper) return;
		sweepRef.current?.cancel();
		sweepRef.current = null;
		wrapper.style.overflow = 'hidden';
		wrapper.inert = pending.close;
		const natural = measureNaturalHeight(wrapper);
		let target = natural;
		if (pending.close) {
			const fourth = wrapper.querySelectorAll('.timeline-item')[3];
			target = fourth
				? fourth.getBoundingClientRect().bottom
					- parseFloat(getComputedStyle(fourth).paddingBottom || '0')
					- wrapper.getBoundingClientRect().top
				: 0;
		}
		if (typeof wrapper.animate !== 'function' || Math.abs(target - pending.from) < 1) {
			wrapper.style.overflow = '';
			wrapper.inert = false;
			if (pending.close) setClosing(false);
			return;
		}
		const animation = wrapper.animate(
			[{ height: `${pending.from}px` }, { height: `${target}px` }],
			{ duration: COLLAPSE_DURATION, easing: COLLAPSE_EASING }
		);
		sweepRef.current = animation;
		animation.finished.then(() => {
			if (sweepRef.current !== animation) return;
			sweepRef.current = null;
			wrapper.inert = false;
			if (!pending.close) {
				wrapper.style.overflow = '';
				return;
			}
			// Hold the four-item height until the list re-renders without the
			// extra items, so releasing the inline height causes no jump.
			wrapper.style.height = `${target}px`;
			setClosing(false);
			requestAnimationFrame(() => {
				wrapper.style.height = '';
				wrapper.style.overflow = '';
			});
		}).catch(() => {});
	}, [all, closing]);
	return <>
		<div class="news-collapse" ref={listRef}>
			<Timeline id={timelineId} title="" items={items} renderType={item => <NewsKind item={item} />}
				renderItem={item => <NewsEntry item={item} awards={item.awards} paper={item.paper} />} />
		</div>
		{profile.news.length > 4 && <button type="button" class="news-toggle" aria-expanded={all} aria-controls={timelineId} data-yo-say={all ? 'You can tuck the older updates away here.' : 'There’s more! Open this to see the earlier updates.'} onClick={toggle}>
			{all ? 'Show less' : 'View all news'} <Icon id={all ? 'arrow-up' : 'arrow-down'} />
		</button>}
	</>;
}

function positionAwardTip(event) {
	if (event.pointerType === 'touch') return;
	const tip = event.target.closest?.('.tip[data-tip]');
	if (!tip) return;
	const paragraph = event.currentTarget;
	const bounds = paragraph.getBoundingClientRect();
	const bubble = getComputedStyle(tip, '::after');
	const halfWidth = (parseFloat(bubble.width) || bounds.width) / 2;
	const height = parseFloat(bubble.height) || 40;
	const x = Math.max(halfWidth, Math.min(event.clientX - bounds.left, bounds.width - halfWidth));
	const y = Math.max(event.clientY, height + 22) - bounds.top;
	paragraph.style.setProperty('--award-tip-x', `${x}px`);
	paragraph.style.setProperty('--award-tip-y', `${y}px`);
}

function resetAwardTip(event) {
	event.currentTarget.style.removeProperty('--award-tip-x');
	event.currentTarget.style.removeProperty('--award-tip-y');
}

function Scholarship({ item }) {
	const date = <span class="date">{item.date}</span>;
	return <li class={item.featured ? 'scholarship-featured' : undefined} data-yo-say={item.yoHint}>
		{item.featured && <ScholarshipMark />}
		{item.issuer ? <span class="scholarship-meta">{date}<span class="scholarship-issuer">{item.issuer}</span></span> : date}
		<h4 class="award-title"><AwardTitle title={item.title} />{item.distinction && <>{' '}<span class="award-distinction">{item.distinction}</span></>}</h4>
	</li>;
}

function CompetitionAward({ item }) {
	const nationalFirstPrize = item.title === 'National First Prize';
	return <li class="competition-award" data-yo-say={item.yoHint}>
		<div class="competition-info">
			<time class="date" dateTime={item.date}>{item.date}</time>
			{item.competition && <h4 class="award-event" onPointerOver={positionAwardTip} onPointerMove={positionAwardTip}
				onPointerLeave={resetAwardTip} onFocusCapture={resetAwardTip}><AwardCompetition item={item} includeCategory={false} /></h4>}
			{item.category && <p class="award-category">{item.category}</p>}
			{(item.role || item.topic) && <div class="award-tags">
				{item.role && <span class="award-role">{item.role}</span>}
				{item.topic && <span class="award-topic"><span class="award-topic-label">Topic</span>{item.topic}</span>}
			</div>}
		</div>
		<div class="competition-prize">
			<div class={'award-title' + (nationalFirstPrize ? ' award-title--honored' : '')}>
				<AwardTitle title={item.title} laurels={nationalFirstPrize} />
			</div>
		</div>
	</li>;
}

function HonorAward({ item }) {
	return <li class="honor-award" data-yo-say={item.yoHint}>
		<span class="date">{item.date}</span>
		<h4 class="award-title">{item.title}</h4>
		{item.issuer && <p class="honor-issuer">{item.issuer}</p>}
	</li>;
}

const awardListClass = { scholarship: 'scholarship-list', competition: 'competition-list', honor: 'honor-list' };

export function AwardsCard() {
	return <>{awardGroups.map(group => {
		const items = group.kind === 'honor'
			? summarizeHonorAwards(profile.awards)
			: profile.awards.filter(item => item.kind === group.kind);
		return <section class="award-group" aria-labelledby={`award-group-${group.kind}`} key={group.kind}>
			<h3 class="award-group-title" id={`award-group-${group.kind}`} data-yo-say={group.yoHint}>{group.title}</h3>
			<ul class={'awards ' + awardListClass[group.kind]}>
				{items.map(item => item.kind === 'scholarship'
					? <Scholarship key={item.id} item={item} />
					: item.kind === 'honor'
						? <HonorAward key={item.id} item={item} />
						: <CompetitionAward key={item.id} item={item} />)}
			</ul>
		</section>;
	})}</>;
}

function PublicationAbstract({ paper, expanded = false, onExpandedChange }) {
	const abstractId = useId();
	const control = useRef(null);
	const action = expanded ? 'Collapse' : 'Expand';
	const toggle = <button type="button" ref={control} class="pub-abstract-toggle" aria-expanded={expanded}
		aria-controls={abstractId} aria-label={action + ' abstract for ' + paper.slug}
		data-yo-say={expanded ? 'You can tuck the abstract away again.' : 'Open this to read the complete abstract.'}
		onClick={() => {
			onExpandedChange(paper.slug, !expanded);
			// The control moves to the end of the visible text.
			requestAnimationFrame(() => control.current?.focus({ preventScroll: true }));
		}}>{action}</button>;
	return <>
		<p class="pub-tldr" data-yo-say="Here is the quick takeaway before the full abstract.">
			<span class="pub-inline-tag">TLDR</span>{paper.tldr}
			{!expanded && toggle}
		</p>
		<Collapse open={expanded} id={abstractId} class="pub-abstract">
			<p class="pub-summary" data-yo-say={paperHints[paper.slug]}><span class="pub-inline-tag">Abstract</span>{paper.abstract}</p>
			{expanded && toggle}
		</Collapse>
	</>;
}

export function PapersCard({ openDialog, abstracts = {}, onAbstractChange = () => {} } = {}) {
	const [failed, setFailed] = useState(null);
	return <>
		{publications.map((paper) => <article class="pub" key={paper.slug} data-paper={paper.slug} data-yo-say={'Let\'s explore ' + paper.slug + '. Hover a resource to see where it goes.'}>
			<div class="pub-meta"><span class="pub-year" data-yo-say={'Here’s Qing’s ' + paper.year + ' paper, ' + paper.slug + '.'}>{paper.year}</span><span class="publication-tag" data-yo-say={paper.paper ? 'You can read the published article through the IEEE link below.' : 'This one is available as a preprint on arXiv.'}>{paper.badge}</span></div>
			<h3 class="pub-title" data-yo-say={'This is ' + paper.slug + '. Select the title to read the paper.'}><a href={paper.paper ?? paper.arxiv} target="_blank" rel="noopener">{paper.title}</a></h3>
			<p class="pub-authors">
				{paper.authors.map((author, i) => <span key={author.name} data-yo-say={author.name + ' helped write this paper.'}>
					{author.highlight ? <b>{author.name}</b> : author.name}{i < paper.authors.length - 1 ? ', ' : ''}
				</span>)}
			</p>
			<p class="venue" data-yo-say={paper.paper ? 'Here’s where the paper was published. The IEEE link below takes you to the article.' : 'You’ll find this preprint on arXiv. The link is right below.'}>{paper.venueFull}</p>
			<PublicationAbstract paper={paper} expanded={abstracts[paper.slug] === true} onExpandedChange={onAbstractChange} />
			<div class="pub-links">
				<DemoLink paper={paper} />
				{publicationResources(paper).map(({ href, label, name, icon, hint }) =>
					<a key={icon} class="link-pill compact-ghost" href={href} target="_blank" rel="noopener"
						aria-label={name || label} title={name || label} data-yo-say={hint}>
						<Icon id={icon} /><span class="compact-action-label">{label}</span>
					</a>)}
				<button type="button" class="link-pill link-pill-copy compact-ghost" title="Citations" aria-haspopup="dialog"
					aria-label={'Citations for ' + paper.title} data-yo-say="Choose a BibTeX citation or another format, then copy it for your bibliography."
					onClick={event => openDialog(event.currentTarget, () => import('./CitationDialog.jsx'), paper, () => setFailed(paper.slug))}>
					<Icon id="quotes" /><span class="compact-action-label">Citations</span>
				</button>
			</div>
			{failed === paper.slug && <div role="status">Citation tools unavailable. Copy BibTeX below.
				<pre style="white-space:pre-wrap;overflow-wrap:anywhere">{paper.bibtex}</pre>
			</div>}
		</article>)}
	</>;
}

export function ExperienceCard() {
	return <>
		<section class="pub-group" aria-labelledby="exp-group-projects">
			<h3 class="pub-group-title" id="exp-group-projects" data-yo-say="Here are the funded research projects Qing has led or contributed to.">Research Projects</h3>
			<ol class="project-list">
				{profile.projects.map((project, index) => <li class="project-item" key={project.id} data-yo-say={project.yoHint}>
					<span class="project-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
					<div class="project-body">
						<div class="project-meta">
							<span class="project-role" data-tone={project.roleTone}>
								{project.roleTone === 'lead' && <Icon id="sparkle" state="active" class="project-role-icon" />}
								{project.role}
							</span>
							<span class="project-program">{project.program}</span>
						</div>
						<h4 class="project-title">{project.title}</h4>
					</div>
				</li>)}
			</ol>
		</section>
		<section class="pub-group" aria-labelledby="exp-group-teaching">
			<h3 class="pub-group-title" id="exp-group-teaching" data-yo-say="Here are the university courses where Qing served as a teaching assistant.">Teaching</h3>
			<ul class="teaching-list">
				{profile.teaching.map(item => <li class="teaching-item" key={item.id} data-yo-say={item.yoHint}>
					<span class="date">{item.year}</span>
					<div class="teaching-body">
						<div class="teaching-meta">
							<span class="teaching-role"><span class="teaching-role-prefix">Course</span>{item.role}</span>
							<span class="teaching-institution">{item.institution}</span>
						</div>
						<h4 class="teaching-course">{item.course}</h4>
					</div>
				</li>)}
			</ul>
		</section>
	</>;
}

// GitHub and Hugging Face show their handles beside the platform name.
const profileHandle = url => '@' + new URL(url).pathname.replace(/\/+$/, '').split('/').pop();

export function ContactEmailCard({ headingId } = {}) {
	const pointerFrame = useRef(0);
	const pointerPosition = useRef(null);
	const specks = useRef(null);
	useEffect(() => () => cancelAnimationFrame(pointerFrame.current), []);
	useEffect(() => mountContactSpecks(specks.current), []);
	const movePointer = event => {
		if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const target = event.currentTarget;
		const bounds = target.getBoundingClientRect();
		if (!bounds.width || !bounds.height) return;
		const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
		const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
		pointerPosition.current = { target, x, y };
		if (pointerFrame.current) return;
		pointerFrame.current = requestAnimationFrame(() => {
			pointerFrame.current = 0;
			const point = pointerPosition.current;
			if (!point) return;
			point.target.style.setProperty('--contact-shift-x', `${(point.x - .5) * 12}px`);
			point.target.style.setProperty('--contact-shift-y', `${(point.y - .5) * 10}px`);
			point.target.style.setProperty('--contact-light-x', `${(point.x - .5) * 100}%`);
			point.target.style.setProperty('--contact-light-y', `${(point.y - .5) * 100}%`);
			point.target.style.setProperty('--contact-rim-turn', `${(point.x - .5) * 90}deg`);
			point.target.dataset.pointerActive = 'true';
		});
	};
	const leavePointer = event => {
		cancelAnimationFrame(pointerFrame.current);
		pointerFrame.current = 0;
		pointerPosition.current = null;
		event.currentTarget.style.removeProperty('--contact-rim-turn');
		delete event.currentTarget.dataset.pointerActive;
	};
	const emailLine = <p class="contact-email" data-yo-say="This is Qing's email address. Send him a note any time.">{profile.contact.email.split('@')[0]}@<wbr />{profile.contact.email.split('@')[1]}</p>;
	return <div class="contact-primary" onPointerEnter={movePointer} onPointerMove={movePointer} onPointerLeave={leavePointer}>
		<div class="contact-water" aria-hidden="true"><i class="contact-light" /><div class="contact-specks" ref={specks} /></div>
		<div class="contact-person">
			<div class="contact-portrait"><img src={profile.avatarSmall} alt="" width="160" height="160" decoding="async" data-image-fallback /></div>
			<div class="contact-identity">
				<h3 id={headingId}>{profile.name}</h3>
				<p>{profile.heroRole}</p>
				{emailLine}
			</div>
		</div>
		<div class="contact-actions">
			<a class="contact-address" href={'mailto:' + profile.contact.email} data-yo-say="Qing's email address — tap it to open your mail app.">
				<Icon id="mail" tone="text" />Email Qing
			</a>
			<a class="contact-mascot-email" href={`mailto:${mascot.email}`}>
				<Icon id="yo" tone="text" />Email {mascot.name}
			</a>
		</div>
	</div>;
}

export function ContactCard() {
	return <div class="card-contact">
		<ContactEmailCard />
		<section class="contact-social" aria-labelledby="contact-profiles-title">
			<h3 id="contact-profiles-title">Research profiles</h3>
			<div class="contact-profile-list">
				<a class="contact-profile" href={profile.contact.github} target="_blank" rel="noopener" data-yo-say="Explore Qing's projects and open-source work on GitHub."><Icon id="github" /><span class="contact-profile-copy"><strong>GitHub</strong><span>{profileHandle(profile.contact.github)}</span></span><Icon id="arrow-up-right" /></a>
				<a class="contact-profile" href={profile.contact.huggingFace} target="_blank" rel="noopener" data-yo-say="Visit Qing's Hugging Face profile for models and research resources."><Icon id="huggingface" /><span class="contact-profile-copy"><strong>Hugging Face</strong><span>{profileHandle(profile.contact.huggingFace)}</span></span><Icon id="arrow-up-right" /></a>
				<a class="contact-profile" href={'https://orcid.org/' + profile.contact.orcid} target="_blank" rel="noopener" data-yo-say="You can find Qing's research record through his ORCID."><Icon id="orcid" /><span class="contact-profile-copy"><strong>ORCID</strong></span><Icon id="arrow-up-right" /></a>
			</div>
		</section>
	</div>;
}
