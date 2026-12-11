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

export function AwardTitle({ title, laurels = false }) {
	return <span class="award-title-artwork">
		{laurels && <AwardOliveBranch />}
		<span>{title}</span>
		{laurels && <AwardOliveBranch mirrored />}
	</span>;
}

export function ScholarshipTitle({ title }) {
	const suffix = ' Graduate Scholarship';
	if (!title.endsWith(suffix)) return <AwardTitle title={title} />;
	const grade = title.slice(0, -suffix.length);
	return <><span class={'scholarship-grade' + (grade === 'First-Class' ? ' scholarship-grade--first' : '')}>{grade}</span>{suffix}</>;
}
