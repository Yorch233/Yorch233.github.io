/** Decorative SVG from a [line, filled] pair of the icon family. UiIcon looks
    the pair up by id; code that must not load that set passes its own. */
export default function IconGlyph({ id, icon, state = 'auto', tone, class: className = '', ...props }) {
 return <svg {...props} class={`ui-icon icon ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-icon={id} data-state={state} data-tone={tone}>
  <g class="ui-icon__line" dangerouslySetInnerHTML={{ __html: icon[0] }} />
  {icon[1] && <g class="ui-icon__filled" dangerouslySetInnerHTML={{ __html: icon[1] }} />}
 </svg>;
}
