# AgentNote

Source: [`src/components/navigation/AgentNote.astro`](../../../src/components/navigation/AgentNote.astro).

One sentence that points fetching agents to [`llms.txt`](../../features/discovery/discovery-files.md).
Render it once per page, inside `<main>`.

- People never meet it: the stylesheet sets `display: none`, so it takes no
  space, keyboard focus or screen reader speech.
- Hide it with the stylesheet only. Readers that convert HTML without CSS drop
  text marked with `hidden` or an inline style.
- Keep it factual, with the full address as both text and target. State where
  things are and give no commands, since agents distrust hidden instructions.
