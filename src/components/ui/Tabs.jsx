// Keep selection, roving focus and indicator geometry together in UI SDK.
export default function Tabs({ id, label, items, initial, onChange, children }) {
	return <ui-tabs id={id} default-value={initial} onvaluechange={event => onChange(event.detail.value)}>
		<ui-tabs-list aria-label={label}>
			<ui-tabs-indicator aria-hidden="true" />
			{items.map(({ id, label }) => <ui-tabs-tab key={id} value={id}>
				<button type="button">{label}</button>
			</ui-tabs-tab>)}
		</ui-tabs-list>
		{items.map(({ id }) => <ui-tabs-panel key={id} value={id}>
			{children(id)}
		</ui-tabs-panel>)}
	</ui-tabs>;
}
