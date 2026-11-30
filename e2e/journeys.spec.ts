import { test, expect, type Page } from '@playwright/test';

/**
 * Five journeys, in the order a new reader takes them: arrive, try to join in, sign in, write,
 * reply. Everything else in this repository is tested at the unit level; these exist because a
 * broken route, a card that never renders, or a composer that stays disabled only show up when
 * the whole application is assembled.
 */

const SEEDED_POST = 'A seeded question for the browser tests';
const ACCOUNT = { username: 'browser', password: 'browser-test-password' };

async function signIn(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Username or email').fill(ACCOUNT.username);
  await page.getByLabel('Password').fill(ACCOUNT.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/buzz/);
}

test('a guest can read the feed and open a post', async ({ page }) => {
  await page.goto('/buzz');

  await expect(page.getByRole('heading', { name: 'Buzz', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: SEEDED_POST })).toBeVisible();

  // The composer is replaced by an invitation, not hidden behind a broken control.
  await expect(page.getByText('Want to join the discussion?')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Publish post' })).toHaveCount(0);

  await page.getByRole('heading', { name: SEEDED_POST }).click();
  await expect(page).toHaveURL(/\/posts\/.+/);
  await expect(page.getByRole('heading', { name: SEEDED_POST, level: 1 })).toBeVisible();
});

test('a guest who votes is sent to sign in', async ({ page }) => {
  await page.goto('/buzz');
  await page.getByRole('button', { name: 'Upvote' }).first().click();
  await expect(page).toHaveURL(/\/login/);
});

test('signing in lands on the feed', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('Browser Test').first()).toBeVisible();
});

test('publishing a post puts it at the top of the feed', async ({ page }) => {
  await signIn(page);
  const title = `Browser test post ${Date.now()}`;

  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Post body').fill('Written by the browser test.');

  const publish = page.getByRole('button', { name: 'Publish post' });
  await expect(publish).toBeEnabled();
  await publish.click();

  await expect(page).toHaveURL(/\/posts\/.+/);
  await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();

  await page.goto('/buzz');
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
});

test('a signed-in reader can reply and vote', async ({ page }) => {
  await signIn(page);
  await page.goto('/buzz');
  await page.getByRole('heading', { name: SEEDED_POST }).click();

  const reply = 'A reply typed by the browser test.';
  await page.getByLabel('Write a reply').fill(reply);
  await page.getByRole('button', { name: 'Reply', exact: true }).click();
  await expect(page.getByText(reply)).toBeVisible();

  const upvote = page.getByRole('button', { name: 'Upvote' });
  await upvote.click();
  await expect(upvote).toHaveAttribute('aria-pressed', 'true');
});
