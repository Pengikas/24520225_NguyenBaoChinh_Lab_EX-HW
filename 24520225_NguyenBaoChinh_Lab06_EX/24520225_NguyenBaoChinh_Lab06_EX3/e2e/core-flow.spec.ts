import { expect, test } from '@playwright/test';

test.describe('Core Evidence Feed E2E & WCAG 2.2 AA Verification', () => {
  test('submits valid evidence, rejects invalid URL, and toggles aria-pressed button', async ({ page }) => {
    await page.goto('/');

    // 1. Kiểm tra Zod validation báo lỗi accessible role="alert" với URL không hợp lệ
    await page.getByLabel('Evidence Title').fill('Tournament Clip 02');
    await page.getByLabel('HTTPS Source URL').fill('http://not-https.example.com');
    await page.getByRole('button', { name: 'Submit Evidence' }).click();
    await expect(page.getByRole('alert')).toContainText('Only HTTPS URLs are permitted');

    // 2. Submit dữ liệu hợp lệ
    await page.getByLabel('HTTPS Source URL').fill('https://cdn.example.com/clip-02.png');
    await page.getByRole('button', { name: 'Submit Evidence' }).click();
    await expect(page.getByRole('heading', { name: 'Tournament Clip 02' })).toBeVisible();

    // 3. Kiểm tra nút Verify chuẩn WCAG 2.2 AA với dynamic aria-pressed
    const verifyBtn = page.getByRole('button', { name: 'Verify Tournament Clip 02' });
    await expect(verifyBtn).toHaveAttribute('aria-pressed', 'false');
    await verifyBtn.click();
    await expect(verifyBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
