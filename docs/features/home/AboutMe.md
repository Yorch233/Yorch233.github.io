# AboutMe

Source: [`src/features/home/components/AboutMe.jsx`](../../../src/features/home/components/AboutMe.jsx).
Layout and reading order are specified in the [About Me view](../../pages/AboutMe.md).

- Build identity links and biography from [`profile.js`](../../../src/data/profile.ts).
  Keep the email address and platform handles visible. Distinguish GitHub and
  Hugging Face by platform in the accessible link name.
- Preserve the biography wording and emphasis. Bold the head phrases of a
  research direction, and keep the small silhouette with the first word of
  the first head. Use black for connectors between heads in light mode.
- The responsive portrait uses the supplied variants and an empty alt text
  beside the author’s name. Reserve its space with a silhouette while loading
  or when unavailable. Keep authored links and keyboard focus visible.
- See [asset maintenance](../../assets.md) for the 384px and 768px derivatives.
