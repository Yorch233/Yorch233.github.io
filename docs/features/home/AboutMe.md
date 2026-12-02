# AboutMe

Source: [`src/features/home/components/AboutMe.jsx`](../../../src/features/home/components/AboutMe.jsx).
Layout and reading order are specified in the [About Me view](../../pages/AboutMe.md).

- Build identity links and biography from [`profile.js`](../../../src/data/profile.ts).
  Keep the email address and platform handles visible. Distinguish GitHub and
  Hugging Face by platform in the accessible link name.
- Preserve the biography wording and emphasis. Give a multi-word research
  direction one continuous term color. Bold its head phrases only, and keep
  the small silhouette with the first word of the first head.
- The responsive portrait uses the supplied variants and an empty alt text
  beside the author’s name. Keep authored links and keyboard focus visible.
- See [asset maintenance](../../assets.md) for the 384px and 768px derivatives.
