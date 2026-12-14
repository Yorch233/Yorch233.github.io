import { useId } from 'preact/hooks';
import '@/features/home/styles/timeline.css';

export default function Timeline({ items, renderItem, renderType, id, title = 'Timeline', className = '' }) {
	const headingId = useId();
	return <section class={'timeline ' + className} aria-labelledby={title ? headingId : undefined} aria-label={title ? undefined : 'Timeline'}>
		{title && <h3 id={headingId} class="timeline-heading">{title}</h3>}
		<ol id={id} class="timeline-list news">
			{items.map((item, index) => <li class={'timeline-item' + (index === 0 ? ' is-latest' : '')} key={item.id || item.date + index} data-yo-say={item.yoHint}>
				<div class="timeline-date date">{renderType?.(item)}<time dateTime={item.dateTime || (/^\d{4}$/.test(item.date) ? item.date : undefined)}>{item.date}</time></div>
				<span class="timeline-marker" aria-hidden="true" />
				<div class="timeline-content">
					{renderItem(item, index)}
				</div>
			</li>)}
		</ol>
	</section>;
}
