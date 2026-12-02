export interface SectionGuide {
  id: string;
  label: string;
}

// Section destinations for the demo section rulers.
export const demoGuides = {
	RSB: [
		{ id: 'rsb-title', label: 'Overview' },
		{ id: 'rsb-resources', label: 'Resources' },
		{ id: 'abstract-heading', label: 'Abstract' },
		{ id: 'keywords-heading', label: 'Key Words' },
		{ id: 'rsb-method', label: 'Method' },
		{ id: 'audio-heading', label: 'Audio Samples' },
		{ id: 'citation-heading', label: 'Citation' }
	],
	CoF: [
		{ id: 'cof-title', label: 'Overview' },
		{ id: 'cof-resources', label: 'Resources' },
		{ id: 'cof-abstract-heading', label: 'Abstract' },
		{ id: 'cof-keywords-heading', label: 'Key Words' },
		{ id: 'cof-audio-heading', label: 'Audio Samples' },
		{ id: 'cof-results-heading', label: 'Results' },
		{ id: 'cof-citation-heading', label: 'Citation' }
	]
} satisfies Record<"RSB" | "CoF", SectionGuide[]>;
