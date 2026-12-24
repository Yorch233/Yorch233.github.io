import { readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { siteConfig } from '@/config/site';
import { publications } from '@/data/publications';
import { homeSections } from '@/features/home/home-history.js';
import { llmsTxt, robotsTxt, sitemapAddresses } from '@/features/discovery/discovery-files';

test('robots.txt opens every page to every crawler and names the sitemap', () => {
	const lines = robotsTxt().split('\n');
	expect(lines).toContain('User-agent: *');
	expect(lines).toContain('Allow: /');
	expect(lines).toContain(`Sitemap: ${siteConfig.url}/sitemap.xml`);
	expect(lines.filter(line => /^(disallow|crawl-delay):/i.test(line))).toEqual([]);
});

test('the sitemap lists every page route once, in its final address form', () => {
	const routes = readdirSync('src/pages', { recursive: true, encoding: 'utf8' })
		.filter(file => file.endsWith('.astro') && file !== '404.astro')
		.flatMap(file => file === '[section].astro' ? homeSections.map(section => `${section}/`) : [file.replace(/index\.astro$/, '')])
		.map(path => `${siteConfig.url}/${path}`);
	expect([...sitemapAddresses()].sort()).toEqual(routes.sort());
});

test('llms.txt follows the format and links each paper to its installation guide', () => {
	const text = llmsTxt();
	expect(text).toMatch(/^# Qing Yao\n\n> \S/);
	expect(text.match(/^# /gm)).toHaveLength(1);
	expect(text).not.toMatch(/undefined|mailto:|@stmail/);
	for (const line of text.split('\n').filter(line => line.startsWith('- '))) expect(line).toMatch(/^- \[[^\]]+\]\(https:\/\/[^)\s]+\): \S/);
	for (const paper of publications) {
		expect(text).toContain(`https://raw.githubusercontent.com/Yorch233/${paper.slug}/refs/heads/main/docs/installation.md`);
		expect(text).toContain(`${siteConfig.url}${paper.demo}`);
	}
});
