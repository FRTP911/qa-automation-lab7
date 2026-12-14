import { test, expect } from '@playwright/test';

test.describe('Варіант 5. Контекстне меню', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/context_menu');
    await expect(
      page.getByRole('heading', { name: 'Context Menu' }),
    ).toBeVisible();
  });

  test('права кнопка миші викликає повідомлення з очікуваним текстом', async ({
    page,
  }) => {
    const dialogDetails = { type: '', message: '' };

    page.once('dialog', async (dialog) => {
      dialogDetails.type = dialog.type();
      dialogDetails.message = dialog.message();
      await dialog.accept();
    });

    await page.locator('#hot-spot').click({ button: 'right' });

    await expect
      .poll(() => dialogDetails.message)
      .toBe('You selected a context menu');
    expect(dialogDetails.type).toBe('alert');

    await expect(page).toHaveURL(/\/context_menu$/);
    await expect(page.locator('#hot-spot')).toBeVisible();
  });

  test('скасування діалогу не змінює сторінку, меню можна викликати повторно', async ({
    page,
  }) => {
    let dismissedMessage = '';

    page.once('dialog', async (dialog) => {
      dismissedMessage = dialog.message();
      await dialog.dismiss();
    });

    await page.locator('#hot-spot').click({ button: 'right' });
    await expect.poll(() => dismissedMessage).toBe('You selected a context menu');

    await expect(page).toHaveURL(/\/context_menu$/);

    let repeatedMessage = '';

    page.once('dialog', async (dialog) => {
      repeatedMessage = dialog.message();
      await dialog.accept();
    });

    await page.locator('#hot-spot').click({ button: 'right' });
    await expect.poll(() => repeatedMessage).toBe('You selected a context menu');

    await expect(
      page.getByRole('heading', { name: 'Context Menu' }),
    ).toBeVisible();
  });
});
