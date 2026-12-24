// Names and groups of the icon family. The drawings are in ui-icon-artwork.js;
// `npm run icons:build` turns both into the registries and the public exports.
const groups = {
 Destinations: {
  home: 'Home', user: 'About Me', news: 'News', file: 'Publications', cap: 'Experience', trophy: 'Awards', mail: 'Contact',
  publication: 'Published paper', announcement: 'Announcement', cv: 'CV'
 },
 Research: {
  people: 'Advisor and collaborators', pin: 'Location', cube: 'Cube', nodes: 'Schrödinger bridges', layers: 'Layers', dataset: 'Dataset',
  'diffusion-models': 'Diffusion models', 'masked-diffusion': 'Masked diffusion', 'neural-codec': 'Neural audio codec'
 },
 Actions: {
  external: 'Open resource', terminal: 'Terminal', quotes: 'Citations', code: 'Code', copy: 'Copy citation', download: 'Download',
  check: 'Success', alert: 'Problem', 'help-circle': 'Help', search: 'Search', settings: 'Settings', menu: 'Menu', grid: 'Action menu',
  close: 'Close', plus: 'Expand', minus: 'Collapse', maximize: 'Maximize', minimize: 'Minimize', refresh: 'Refresh', loading: 'Loading'
 },
 Directions: {
  'arrow-left': 'Back', 'arrow-right': 'Continue', 'arrow-up': 'Show less', 'arrow-down': 'Show more', 'arrow-up-right': 'Open in a new tab'
 },
 Audio: {
  play: 'Play', pause: 'Pause', replay: 'Replay', audio: 'Volume', 'volume-low': 'Quiet volume', 'volume-off': 'Muted',
  wave: 'Waveform', spectrogram: 'Spectrogram', spectrum: 'Spectrum', denoising: 'Denoising', dereverberation: 'Dereverberation'
 },
 Charts: { 'bar-chart': 'Bar chart', 'line-chart': 'NFE curves', 'sampling-budget': 'Sampling budget' },
 Appearance: {
  sun: 'Light mode', moon: 'Dark mode', cloud: 'Cloud', sunrise: 'Morning sky', daytime: 'Daytime sky', sunset: 'Evening sky', night: 'Night sky',
  sparkle: 'Highlight', yo: 'Mr. Yo', hand: 'Wave goodbye'
 },
 Brands: {
  pdf: 'PDF', arxiv: 'arXiv paper', 'arxiv-logo': 'arXiv', ieee: 'IEEE', github: 'GitHub', orcid: 'ORCID',
  huggingface: 'Hugging Face', modelscope: 'ModelScope'
 }
};

export const uiIconCatalog = Object.entries(groups).flatMap(([group, icons]) => Object.entries(icons).map(([id, label]) => ({ id, label, group })));

// One blue pair and one quiet gray for the whole family. Controls retint them
// through --ui-icon-active, --ui-icon-secondary and --ui-icon-inactive.
export const uiIconPalette = { active: '#3189f5', secondary: '#bfdfff', inactive: '#8591a3' };

// Marks that keep a brand color, for the profile links under the name.
export const profileIcons = {
 email: { icon: 'mail', color: '#1686f8', secondary: '#e4f2ff' },
 github: { icon: 'github', color: '#24292f', secondary: '#fff' },
 huggingface: { icon: 'huggingface', color: '#ffb900', secondary: '#fff0a0' },
 orcid: { icon: 'orcid', color: '#a6ce39', secondary: '#fff' }
};
