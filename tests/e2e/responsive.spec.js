import { expect, test } from '@playwright/test'

const viewports = [390, 600, 760, 900, 1440]

for (const width of viewports) {
  test(`layout remains usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')

    const menuButton = page.locator('.menu-toggle')
    const navigation = page.getByRole('navigation', {
      name: 'Navigation principale',
    })

    if (width <= 760) {
      await expect(menuButton).toBeVisible()
      await menuButton.click()
      await expect(navigation).toBeVisible()
      await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    } else {
      await expect(menuButton).toBeHidden()
      await expect(navigation).toBeVisible()
    }

    await expect(page.getByLabel('Nom complet')).toBeVisible()
    await expect(page.getByLabel('Adresse e-mail')).toBeVisible()
    await expect(page.getByLabel('Votre message')).toBeVisible()

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }))

    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport)
    expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport)
  })
}
