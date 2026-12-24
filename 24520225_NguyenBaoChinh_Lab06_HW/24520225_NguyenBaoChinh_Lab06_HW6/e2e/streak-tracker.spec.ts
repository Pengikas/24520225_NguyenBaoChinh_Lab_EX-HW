import { test, expect } from '@playwright/test';

test.describe('Man Dan FC Streak Tracker — End-to-End Verification', () => {
  test('renders initial 6-match losing streak, 2nd-from-bottom delta, and updates live', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('losing-streak-count')).toContainText('6');
    await expect(page.getByTestId('points-to-safety')).toContainText('-3 pts');

    // Record another loss -> streak escalates to 7
    await page.getByRole('button', { name: 'Record League Loss (0–2)' }).click();
    await expect(page.getByTestId('losing-streak-count')).toContainText('7');

    // Record a win -> streak resets to 0 and points-to-safety becomes LEVEL
    await page.getByRole('button', { name: 'Record League Win (2–1)' }).click();
    await expect(page.getByTestId('losing-streak-count')).toContainText('0');
    await expect(page.getByTestId('points-to-safety')).toContainText('LEVEL');
  });

  test('triggers Sentry RUM matchday traffic spike span and publishes Zod-validated fan story', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: /Simulate Matchday Traffic Spike/i }).click();
    await expect(page.getByTestId('sentry-trace-list')).toContainText('matchday.traffic.spike');

    await page.getByLabel('Fan Name').fill('Nguyen Bao Chinh');
    await page.getByLabel('Reaction Headline').fill('Defensive spacing needs urgent overhaul');
    await page.getByLabel('Commentary (min 10 chars)').fill('We must defend set-pieces tightly to climb out of 2nd-from-bottom.');
    await page.getByRole('button', { name: 'Publish Fan Reaction Story' }).click();

    await expect(
      page.getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })
    ).toBeVisible();
  });

  test('resets losing streak on draw and captures handled exception in Sentry telemetry HUD', async ({ page }) => {
    await page.goto('/');

    // Draw breaks losing streak -> 0 while keeping Man Dan FC 2nd-from-bottom (-2 pts to safety)
    await page.getByRole('button', { name: 'Record League Draw (1–1)' }).click();
    await expect(page.getByTestId('losing-streak-count')).toContainText('0');
    await expect(page.getByTestId('points-to-safety')).toContainText('-2 pts');

    // Trigger Sentry exception capture and verify Event ID renders
    await page.getByRole('button', { name: /Test Sentry Exception/i }).click();
    await expect(page.getByTestId('sentry-captured-exception')).toContainText('Sentry Captured Exception');
  });
});
