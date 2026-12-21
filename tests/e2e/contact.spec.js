import { expect, test } from '@playwright/test'

test('opens WhatsApp with the completed contact message', async ({ page }) => {
  await page.goto('./')

  await page.getByLabel('Nom complet').fill('Camille Exemple')
  await page.getByLabel('Adresse e-mail').fill('camille@example.com')
  await page.getByLabel('Sujet').fill('Prise de contact')
  await page.getByLabel('Votre message').fill(
    'Bonjour, je souhaite échanger au sujet de votre portfolio.',
  )

  const popupPromise = page.waitForEvent('popup')

  await page.getByRole('button', {
    name: 'Continuer sur WhatsApp',
  }).click()

  const popup = await popupPromise
  await expect(popup).toHaveURL(/wa\.me\/237699036049/)

  const message = new URL(popup.url()).searchParams.get('text')
  expect(message).toContain('Camille Exemple')
  expect(message).toContain('camille@example.com')
  expect(message).toContain('Prise de contact')
})
