import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import profile from '../../data/profile.js';
import { publications } from '../../data/publications.js';
import UiIcon from './UiIcon.jsx';
import CitationDialog from './CitationDialog.jsx';
import Collapse from './Collapse.jsx';
import Timeline from './Timeline.jsx';
import { NewsKind, NewsResources } from './NewsDetails.jsx';
import DemoLink from './DemoLink.jsx';
import { COLLAPSE_DURATION, COLLAPSE_EASING, measureNaturalHeight, prefersReducedMotion } from '../../lib/collapse-motion.js';

export const Icon = UiIcon;
const rich = (text) => ({ __html: text });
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
		const award = item.awardId ? profile.awards.find(entry => entry.id === item.awardId) : null;
		const paper = item.paperSlug ? publications.find(entry => entry.slug === item.paperSlug) : null;
		return { ...item, id: item.awardId, award, paper, yoHint: item.yoHint || award?.yoHint };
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
			<Timeline id={timelineId} items={items} renderType={item => <NewsKind item={item} />} renderItem={item => item.award
				? <p>Received a <span class="accent">{item.award.title}</span> in <AwardCompetition item={item.award} />, as {item.award.role.toLowerCase()} and {item.award.contribution.toLowerCase()}. <a href="#awards" data-yo-say="Want to see what the team built? Take a look at the award details.">View award details</a>.</p>
				: <><p dangerouslySetInnerHTML={rich(item.html)} />{item.kind === 'publication' && <NewsResources item={item} paper={item.paper} />}</>} />
		</div>
		{profile.news.length > 4 && <button class="news-toggle" type="button" aria-expanded={all} aria-controls={timelineId} data-yo-say={all ? 'You can tuck the older updates away here.' : 'There’s more! Open this to see the earlier updates.'} onClick={toggle}>
			{all ? 'Show less' : 'View all news'} <Icon id={all ? 'arrow-up' : 'arrow-down'} />
		</button>}
	</>;
}

function AwardCompetition({ item }) {
	return <><span class="tip tip-wide" tabIndex={0} data-tip={item.competitionChinese}>{item.competition}</span>{item.category && <> ({item.category})</>}</>;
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

function AwardOliveBranch({ mirrored = false }) {
	return <svg class={'award-olive' + (mirrored ? ' award-olive--right' : '')} viewBox="0 0 24 40" aria-hidden="true" focusable="false">
		<path d="M21 37C7 30 5 16 13 4" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" />
		<g fill="currentColor">
			<path d="M12 7C9 4 11 1 15 0C16 4 15 6 12 7Z" />
			<path d="M9 13C4 12 3 8 4 5C8 7 10 10 9 13Z" />
			<path d="M9 16C9 11 13 8 17 8C16 13 13 16 9 16Z" />
			<path d="M8 22C3 20 1 16 2 12C7 15 9 18 8 22Z" />
			<path d="M10 25C9 20 12 17 16 16C16 21 14 24 10 25Z" />
			<path d="M13 30C7 30 3 27 2 23C8 23 12 26 13 30Z" />
			<path d="M16 33C13 29 14 25 18 22C20 27 19 31 16 33Z" />
			<path d="M21 37C15 39 10 37 8 33C14 32 18 34 21 37Z" />
		</g>
	</svg>;
}

function AwardTitleArtwork({ title, honored, glint = false }) {
	return <span class={'award-title-artwork' + (glint ? ' award-title-glint' : '')} aria-hidden={glint ? 'true' : undefined}>
		{honored && <AwardOliveBranch />}
		<span>{title}</span>
		{honored && <AwardOliveBranch mirrored />}
	</span>;
}

function Award({ item }) {
	const nationalFirstPrize = item.title === 'National First Prize';
	return <li data-yo-say={item.yoHint}>
		<span class="date">{item.date}</span>
		<div class="award-heading">
			<h3 class={'award-title' + (nationalFirstPrize ? ' award-title--honored' : '')}>
				<AwardTitleArtwork title={item.title} honored={nationalFirstPrize} />
				{nationalFirstPrize && <AwardTitleArtwork title={item.title} honored glint />}
			</h3>
			<span class="award-role">{item.role}</span>
		</div>
		<p class="award-event" onPointerOver={positionAwardTip} onPointerMove={positionAwardTip}
			onPointerLeave={resetAwardTip} onFocusCapture={resetAwardTip}><AwardCompetition item={item} /></p>
		<div class="award-tags"><span class="award-topic"><span class="award-topic-label">Topic</span>{item.topic}</span></div>
	</li>;
}

export function AwardsCard() {
	return <ul class="news awards">{profile.awards.map((item, i) => <Award key={item.date + i} item={item} />)}</ul>;
}

function PublicationAbstract({ paper, expanded = false, onExpandedChange }) {
	const abstractId = useId();
	const collapsedToggle = useRef(null);
	const expandedToggle = useRef(null);
	const toggle = next => {
		onExpandedChange(paper.slug, next);
		// The clicked control unmounts with the layout flip; carry focus over.
		requestAnimationFrame(() => (next ? expandedToggle : collapsedToggle).current?.focus({ preventScroll: true }));
	};
	return <>
		<p class="pub-tldr" data-yo-say="Here is the quick takeaway before the full abstract.">
			<span class="pub-inline-tag">TLDR</span>{paper.tldr}
			{!expanded && <button type="button" ref={collapsedToggle} class="pub-abstract-toggle" aria-expanded={false}
				aria-controls={abstractId} aria-label={'Expand abstract for ' + paper.slug}
				data-yo-say="Open this to read the complete abstract."
				onClick={() => toggle(true)}>Expand</button>}
		</p>
		<Collapse open={expanded} id={abstractId} class="pub-abstract">
			<p class="pub-summary" data-yo-say={paperHints[paper.slug]}><span class="pub-inline-tag">Abstract</span>{paper.abstract}</p>
			{expanded && <button type="button" ref={expandedToggle} class="pub-abstract-toggle" aria-expanded={true}
				aria-controls={abstractId} aria-label={'Collapse abstract for ' + paper.slug}
				data-yo-say="You can tuck the abstract away again."
				onClick={() => toggle(false)}>Collapse</button>}
		</Collapse>
	</>;
}

export function PapersCard({ abstracts = {}, onAbstractChange = () => {} } = {}) {
	const [citation, setCitation] = useState(null);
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
				{paper.paper && <a class="link-pill" href={paper.paper} target="_blank" rel="noopener" data-yo-say="Open the published paper on IEEE Xplore."><Icon id="ieee" />IEEE</a>}
				<a class="link-pill compact-ghost" aria-label="arXiv preprint" title="arXiv preprint" href={paper.arxiv} target="_blank" rel="noopener" data-yo-say={'Read the ' + paper.slug + ' preprint on arXiv.'}><Icon id="arxiv-logo" /><span class="compact-action-label">arXiv</span></a>
				<a class="link-pill compact-ghost" aria-label="Source code on GitHub" title="Source code on GitHub" href={paper.code} target="_blank" rel="noopener" data-yo-say={'Take a peek at the open-source ' + paper.slug + ' implementation on GitHub!'}><Icon id="github" /><span class="compact-action-label">GitHub</span></a>
				{paper.huggingface && <a class="link-pill compact-ghost" aria-label="Models on Hugging Face" title="Models on Hugging Face" href={paper.huggingface} target="_blank" rel="noopener" data-yo-say={'Browse the ' + paper.slug + ' models on Hugging Face.'}><Icon id="huggingface" /><span class="compact-action-label">Hugging Face</span></a>}
				{paper.modelscope && <a class="link-pill compact-ghost" aria-label="Models on ModelScope" title="Models on ModelScope" href={paper.modelscope} target="_blank" rel="noopener" data-yo-say={'The ' + paper.slug + ' models are also on ModelScope.'}><Icon id="modelscope" /><span class="compact-action-label">ModelScope</span></a>}
				<button type="button" class="link-pill link-pill-copy compact-ghost" title="Citations" aria-haspopup="dialog"
					aria-label={'Citations for ' + paper.title} data-yo-say="Choose a BibTeX citation or another format, then copy it for your bibliography."
					onClick={event => setCitation({ paper, trigger: event.currentTarget })}>
					<Icon id="quotes" /><span class="compact-action-label">Citations</span>
				</button>
			</div>
		</article>)}
		{citation && <CitationDialog {...citation} onClose={() => setCitation(null)} />}
	</>;
}

// The profile rows name the platform and show its account, so a visitor can
// find Qing there without following the link.
const profileHandle = url => '@' + new URL(url).pathname.replace(/\/+$/, '').split('/').pop();

export function ContactCard() {
	return <div class="card-contact">
		<div class="contact-primary">
			<div class="contact-identity">
				<div class="contact-portrait"><img src={profile.avatarSmall} alt="" width="160" height="160" /></div>
				<div class="contact-person">
					<h3>{profile.name}</h3>
					<p>{profile.role}</p>
					<p>{profile.heroRole}</p>
				</div>
			</div>
			<div class="contact-banner-content">
				<p class="contact-email" data-yo-say="This is Qing's email address. Send him a note any time.">{profile.contact.email.split('@')[0]}@<wbr />{profile.contact.email.split('@')[1]}</p>
				<div class="contact-actions">
					<a class="contact-address contact-mail" href={'mailto:' + profile.contact.email} data-yo-say="Qing's email address — tap it to open your mail app."><i class="contact-mail-fill" aria-hidden="true" /><Icon id="mail" /><span>Email Qing</span></a>
				</div>
			</div>
		</div>
		<section class="contact-social" aria-labelledby="contact-profiles-title">
			<h3 id="contact-profiles-title">Research profiles</h3>
			<div class="contact-profile-list">
				<a class="contact-profile" href={profile.contact.github} target="_blank" rel="noopener" data-yo-say="Explore Qing's projects and open-source work on GitHub."><Icon id="github" /><span class="contact-profile-copy"><strong>GitHub</strong><span>{profileHandle(profile.contact.github)}</span></span><Icon id="arrow-right" /></a>
				<a class="contact-profile" href={profile.contact.huggingFace} target="_blank" rel="noopener" data-yo-say="Visit Qing's Hugging Face profile for models and research resources."><Icon id="huggingface" /><span class="contact-profile-copy"><strong>Hugging Face</strong><span>{profileHandle(profile.contact.huggingFace)}</span></span><Icon id="arrow-right" /></a>
				<a class="contact-profile" href={'https://orcid.org/' + profile.contact.orcid} target="_blank" rel="noopener" data-yo-say="You can find Qing's research record through his ORCID."><Icon id="orcid" /><span class="contact-profile-copy"><strong>ORCID</strong><span>{profile.contact.orcid}</span></span><Icon id="arrow-right" /></a>
			</div>
		</section>
	</div>;
}
