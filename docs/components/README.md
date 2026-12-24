# Components

Each note describes the component's role, the behavior its callers rely on,
and where to verify it. The folders follow the source structure under
[`src/components/`](../../src/components): controls that more than one
feature uses. Page shells and the cards that serve one feature are
documented with that feature in [Features](../features/README.md). The
[shared design guide](../design.md) owns site-wide tokens and materials.

## UI controls

| Component | Responsibility |
| --- | --- |
| [Reading controls and Tabs](./ui/Controls.md) | Reading actions and keyboard selection |
| [UiIcon](./ui/UiIcon.md) | Icon rendering and state in Astro and Preact |
| [Collapse](./ui/Collapse.md) | Accessible height disclosures |
| [CopyButton](./ui/CopyButton.md) | Clipboard actions and status events |
| [DiscreteSlider](./ui/DiscreteSlider.md) | Accessible discrete range controls |

## Navigation

| Component | Responsibility |
| --- | --- |
| [SiteFooter](./navigation/SiteFooter.md) | Copyright and footer behavior |
| [AgentNote](./navigation/AgentNote.md) | Hidden pointer to `llms.txt` for fetching agents |
