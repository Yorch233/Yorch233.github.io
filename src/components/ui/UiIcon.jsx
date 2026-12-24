import { uiIconsClient } from '@/lib/ui-icons-client.js';
import IconGlyph from './IconGlyph.jsx';

/** Decorative SVG. The enclosing labeled control owns its accessible name. */
export default function UiIcon({ id, ...props }) {
 const icon = uiIconsClient[id];
 if (!icon) throw new Error(`Unknown UI icon: ${id}. Run npm run icons:build after using a new id.`);
 return <IconGlyph {...props} id={id} icon={icon} />;
}
