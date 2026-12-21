import { expect, test } from '@playwright/test'

test('switches from French to English and back', async ({ page }) => {
  await page.goto('./')

  await expect(page.getByRole('navigation', {
    name: 'Navigation principale',
  })).toBeVisible()

  await page.getByRole('button', {
    name: /EN — Passer en anglais/,
  }).click()

  await expect(page).toHaveURL(/\/Portfolio\/en\/$/)
  await expect(page.getByRole('navigation', {
    name: 'Main navigation',
  })).toBeVisible()

  await page.getByRole('button', {
    name: /FR — Switch to French/,
  }).click()

  await expect(page).toHaveURL(/\/Portfolio\/$/)
  await expect(page.getByRole('navigation', {
    name: 'Navigation principale',
  })).toBeVisible()
})
