// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Contact from '../../../src/components/Contact'
import { content, personalInfo } from '../../../src/data/portfolioData'
import { buildMailtoUrl } from '../../../src/utils/contact'

vi.mock('../../../src/utils/contact', () => ({
  buildMailtoUrl: vi.fn(() => '#mailto-test'),
}))

describe('Contact', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  async function fillRequiredFields(user) {
    await user.type(screen.getByLabelText(content.fr.formNameLabel), 'Camille Exemple')
    await user.type(screen.getByLabelText(content.fr.formEmailLabel), 'camille@example.com')
    await user.type(screen.getByLabelText(content.fr.formSubjectLabel), 'Prise de contact')
    await user.type(
      screen.getByLabelText(content.fr.formMessageLabel),
      'Bonjour, je souhaite échanger au sujet de votre portfolio.',
    )
  }

  it('renders labelled fields and both contact channels', () => {
    render(<Contact t={content.fr} personalInfo={personalInfo} />)

    expect(screen.getByLabelText(content.fr.formNameLabel).required).toBe(true)
    expect(screen.getByLabelText(content.fr.formEmailLabel).type).toBe('email')
    expect(screen.getByLabelText(content.fr.formSubjectLabel).required).toBe(true)
    expect(screen.getByLabelText(content.fr.formMessageLabel).required).toBe(true)
    expect(screen.getByRole('button', { name: content.fr.formEmailAction })).toBeTruthy()
    expect(screen.getByRole('button', { name: content.fr.formWhatsAppAction })).toBeTruthy()
  })

  it('opens WhatsApp with the subject and contact details encoded in the message', async () => {
    const user = userEvent.setup()
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Contact t={content.fr} personalInfo={personalInfo} />)

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: content.fr.formWhatsAppAction }))

    expect(openSpy).toHaveBeenCalledOnce()
    const [url, target, features] = openSpy.mock.calls[0]
    expect(url).toContain(personalInfo.whatsappUrl)
    expect(url).toContain(encodeURIComponent('Prise de contact'))
    expect(url).toContain(encodeURIComponent('Camille Exemple'))
    expect(target).toBe('_blank')
    expect(features).toContain('noopener')
    expect(features).toContain('noreferrer')
  })

  it('delegates a valid email submission to the mailto URL builder', async () => {
    const user = userEvent.setup()
    render(<Contact t={content.fr} personalInfo={personalInfo} />)

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: content.fr.formEmailAction }))

    expect(buildMailtoUrl).toHaveBeenCalledWith(
      personalInfo.email,
      'Prise de contact',
      [
        `${content.fr.formNameLabel}: Camille Exemple`,
        `${content.fr.formEmailLabel}: camille@example.com`,
        '',
        'Bonjour, je souhaite échanger au sujet de votre portfolio.',
      ].join('\n'),
    )
    expect(window.location.hash).toBe('#mailto-test')
  })

  it('does not open a contact channel when the form is invalid', async () => {
    const user = userEvent.setup()
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Contact t={content.fr} personalInfo={personalInfo} />)

    await user.click(screen.getByRole('button', { name: content.fr.formWhatsAppAction }))

    expect(openSpy).not.toHaveBeenCalled()
    expect(screen.getByLabelText(content.fr.formNameLabel).validity.valid).toBe(false)
  })

  it('silently ignores submissions caught by the honeypot field', () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Contact t={content.fr} personalInfo={personalInfo} />)

    fireEvent.change(screen.getByLabelText('Website'), {
      target: { value: 'automated submission' },
    })
    fireEvent.submit(screen.getByRole('button', {
      name: content.fr.formWhatsAppAction,
    }).closest('form'))

    expect(openSpy).not.toHaveBeenCalled()
  })

  it('keeps the contact data out of browser storage', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Contact t={content.fr} personalInfo={personalInfo} />)

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: content.fr.formWhatsAppAction }))

    expect(window.localStorage.length).toBe(0)
  })
})
