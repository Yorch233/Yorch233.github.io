import { uiIconsClient } from '@/lib/ui-icons-client.js';

/** Decorative SVG. The enclosing labeled control owns its accessible name. */
export default function UiIcon({ id, state = 'auto', tone, class: className = '', ...props }) {
 const icon = uiIconsClient[id];
 if (!icon) throw new Error(`Unknown UI icon: ${id}`);
 return <svg {...props} class={`ui-icon icon ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-icon={id} data-state={state} data-tone={tone}>
  <g class="ui-icon__line" dangerouslySetInnerHTML={{ __html: icon[0] }} />
  <g class="ui-icon__filled" dangerouslySetInnerHTML={{ __html: icon[1] }} />
 </svg>;
}
