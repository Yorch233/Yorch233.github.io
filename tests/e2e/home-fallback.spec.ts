import { expect, test } from './helpers';
import { publications } from '@/data/publications';
import profile, { summarizeHonorAwards } from '@/data/profile';

test.describe('Homepage without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every navigation destination and publication remains readable', async ({ page }) => {
    await page.goto('/publications');
    const active = page.locator('.toplink[aria-current]');
    await expect(active).toHaveAttribute('href', '/publications');
    const fallback = page.locator('.home-static-fallback');
    const papers = fallback.locator('.home-static-paper');
    for (const [index, paper] of publications.entries()) {
      const article = papers.nth(index);
      await expect(article.getByText(paper.title, { exact: true })).toBeVisible();
      await expect(article.getByText(paper.year, { exact: true })).toBeVisible();
      await expect(article.getByText(paper.badge, { exact: true })).toBeVisible();
      if ('paper' in paper && paper.paper) await expect(article.getByRole('link', { name: 'IEEE', exact: true })).toHaveAttribute('href', paper.paper);
    }
    await expect(fallback.getByRole('link', { name: 'View Demo', exact: true })).toHaveCount(publications.length);
    const abstract = fallback.locator('details').first();
    await abstract.locator('summary').click();
    await expect(abstract.locator('p')).toBeVisible();

    await page.locator('.toplink[href="/news"]').click();
    await expect(fallback.getByRole('heading', { name: 'News' })).toBeVisible();
    await expect(fallback.getByRole('link', { name: 'More about RSB in Publications' })).toHaveAttribute('href', '/publications');

    await page.locator('.toplink[href="/experience"]').click();
    await expect(fallback.getByRole('heading', { name: 'Experience', exact: true })).toBeVisible();
    await expect(fallback.locator('.pub-group-title')).toHaveText(['Research Projects', 'Teaching']);
    await expect(fallback.locator('.project-item')).toHaveCount(profile.projects.length);
    await expect(fallback.locator('.project-index')).toHaveText(['01', '02', '03']);
    await expect(fallback.locator('.teaching-item')).toHaveCount(profile.teaching.length);

    await page.locator('.toplink[href="/awards"]').click();
    const awardGroups = fallback.locator('.award-group');
    await expect(fallback.getByRole('heading', { name: 'Awards', exact: true })).toBeVisible();
    await expect(awardGroups.locator('h3')).toHaveText(['Scholarships', 'Competitions', 'Honors']);
    const scholarships = awardGroups.nth(0).locator('li');
    await expect(scholarships).toHaveCount(4);
    await expect(scholarships.locator('.home-static-date')).toHaveText([
      '2026', '2025–2026', '2024–2025', '2023–2024'
    ]);
    await expect(scholarships.locator('p')).toHaveCount(0);
    await expect(awardGroups.nth(1).locator('.home-static-date')).toHaveText(['2025', '2023']);
    const competitionAwards = profile.awards.filter(award => award.kind === 'competition');
    const competitions = awardGroups.nth(1).locator('.competition-award');
    await expect(competitions).toHaveCount(competitionAwards.length);
    for (const [index, award] of competitionAwards.entries()) {
      const competition = competitions.nth(index);
      await expect(competition.locator('.award-event')).toHaveText(award.competition);
      await expect(competition.locator('.award-category')).toHaveText(award.category);
      await expect(competition.locator('.award-role')).toHaveText(award.role);
      await expect(competition.locator('.award-topic')).toContainText(award.topic);
      await expect(competition.locator('.competition-prize')).toContainText(award.title);
      await expect(competition).not.toContainText(award.contribution);
      await expect(competition).not.toContainText(award.technologies);
    }
    const honorAwards = summarizeHonorAwards(profile.awards);
    const honors = awardGroups.nth(2).locator('.honor-award');
    await expect(honors).toHaveCount(honorAwards.length);
    for (const [index, award] of honorAwards.entries()) {
      const honor = honors.nth(index);
      await expect(honor.locator('.home-static-date')).toHaveText(award.date);
      await expect(honor.locator('.award-static-title')).toHaveText(award.title);
      if (award.issuer) await expect(honor.locator('.honor-issuer')).toHaveText(award.issuer);
    }
    await page.locator('.contact-trigger[href="/contact"]').click();
    await expect(page).toHaveURL(/\/contact\/?$/);
    await expect(page.locator('.toplink[aria-current]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Email Qing' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Email Mr. Yo', exact: true })).toHaveAttribute('href', 'mailto:mryo@dotmail.com');
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await expect(page.locator('.hero-name')).toBeVisible();
    await page.locator('.toplink[href="/about"]').click();
    await expect(page).toHaveURL(/\/about\/?$/);
    await expect(page.locator('.hero-name')).toBeVisible();
  });
});

test('a failed homepage island leaves the static sections available', async ({ page }) => {
  await page.route(/HomePage(?:\.jsx|\.)/, route => route.abort());
  await page.goto('/publications');
  await expect(page.locator('html')).not.toHaveClass(/is-loading/);
  await expect(page.locator('html')).not.toHaveClass(/home-hydrated/);
  await expect(page.locator('.home-static-fallback').getByRole('heading', { name: 'Publications' })).toBeVisible();
  await page.locator('.toplink[href="/awards"]').click();
  await expect(page).toHaveURL(/\/awards\/?$/);
  await expect(page.locator('.toplink[aria-current]')).toHaveAttribute('href', '/awards');
  await expect(page.locator('.home-static-fallback').getByRole('heading', { name: 'Awards', exact: true })).toBeVisible();
});
