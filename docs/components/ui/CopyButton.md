# CopyButton

Source: [`src/components/ui/CopyButton.astro`](../../../src/components/ui/CopyButton.astro).

Use the shared labeled copy control for paper BibTeX. Keep success tied to an
actual clipboard write. On success, crossfade to the green check and Copied
label briefly. Emit `copy:done` or `copy:error` so the owning surface can
announce status and leave text available for manual copy on failure. See
[PaperCitation](../../features/demo/PaperCitation.md) for that status and fallback.
