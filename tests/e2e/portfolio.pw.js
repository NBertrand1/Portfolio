import { expect, test } from '@playwright/test'

test('switches between the French and English application pages', async ({ page }) => {
  await page.goto('/Portfolio/')
  await expect(page.getByRole('heading', { name: 'À propos de mon parcours' })).toBeVisible()

  await page.getByRole('button', { name: /Passer en anglais/ }).click()
  await expect(page).toHaveURL(/\/Portfolio\/en\/$/)
  await expect(page.getByRole('heading', { name: 'About my background' })).toBeVisible()

  await page.getByRole('button', { name: /Switch to French/ }).click()
  await expect(page).toHaveURL(/\/Portfolio\/$/)
  await expect(page.getByRole('heading', { name: 'À propos de mon parcours' })).toBeVisible()
})

test('keeps navigation, grids and page width correct across responsive breakpoints', async ({ page }) => {
  await page.goto('/Portfolio/')

  for (const width of [320, 390, 600, 760, 761, 900, 901, 1440]) {
    await page.setViewportSize({ width, height: 900 })

    const layout = await page.evaluate(() => {
      const columns = (selector) => getComputedStyle(document.querySelector(selector)).gridTemplateColumns
        .split(' ').length
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        menuDisplay: getComputedStyle(document.querySelector('.menu-toggle')).display,
        navigationDisplay: getComputedStyle(document.querySelector('.main-nav')).display,
        aboutColumns: columns('.about-grid'),
        skillColumns: columns('.skills-grid'),
        projectColumns: columns('.projects-grid'),
        contactColumns: columns('.contact-form-grid'),
      }
    })

    expect(layout.documentWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(layout.viewportWidth)

    if (width <= 760) {
      expect(layout.menuDisplay).not.toBe('none')
      expect(layout.navigationDisplay).toBe('none')
      expect(layout.projectColumns).toBe(1)
    } else {
      expect(layout.menuDisplay).toBe('none')
      expect(layout.navigationDisplay).toBe('flex')
      expect(layout.projectColumns).toBe(2)
    }

    expect(layout.aboutColumns).toBe(width <= 900 ? 1 : 2)
    expect(layout.skillColumns).toBe(width <= 760 ? 1 : width <= 900 ? 2 : 3)
    expect(layout.contactColumns).toBe(width <= 600 ? 1 : 2)
  }
})

test('opens and closes the mobile navigation through its accessible control', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/Portfolio/')

  const menuButton = page.locator('.menu-toggle')
  const navigation = page.getByRole('navigation', { name: 'Navigation principale' })

  await expect(menuButton).toHaveAttribute('aria-label', 'Ouvrir le menu de navigation')
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  await menuButton.click()
  await expect(menuButton).toHaveAttribute('aria-label', 'Fermer le menu de navigation')
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
  await expect(navigation).toBeVisible()

  await navigation.getByRole('link', { name: 'Projets' }).click()
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
})
