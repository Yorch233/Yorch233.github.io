export default function ScholarshipMark() {
	return <svg class="scholarship-mark" viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false">
		<g stroke="currentColor" stroke-width=".85">
			{Array.from({ length: 18 }, (_, i) =>
				<ellipse key={i} cx="50" cy="50" rx="46" ry="29" transform={`rotate(${i * 10} 50 50)`} />
			)}
			<circle cx="50" cy="50" r="26" />
			<circle cx="50" cy="50" r="22" stroke-dasharray="1 3" />
		</g>
		<path d="m50 34 4.3 10.5 11.2 1-8.6 7.4 2.6 11-9.5-5.9-9.5 5.9 2.6-11-8.6-7.4 11.2-1Z" fill="currentColor" />
	</svg>;
}
