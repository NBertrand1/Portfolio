// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Navbar from '../../../src/components/Navbar'
import { content, personalInfo } from '../../../src/data/portfolioData'

function renderNavbar(overrides = {}) {
  const props = {
    navLabels: content.fr.nav,
    navAria: content.fr.navAria,
    theme: 'dark',
    toggleTheme: vi.fn(),
    language: 'fr',
    setLanguage: vi.fn(),
    menuOpen: false,
    setMenuOpen: vi.fn(),
    downloadText: content.fr.downloadCv,
    themeLightText: content.fr.themeLight,
    themeDarkText: content.fr.themeDark,
    themeToggle: content.fr.themeToggle,
    languageToggle: content.fr.languageToggle,
    menuOpenText: content.fr.menuOpen,
    menuCloseText: content.fr.menuClose,
    cvFileName: personalInfo.cvFileName,
    ...overrides,
  }

  return { ...render(<Navbar {...props} />), props }
}

describe('Navbar', () => {
  it('renders the five primary navigation links and the CV link', () => {
    renderNavbar()

    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeTruthy()
    expect(screen.getAllByRole('link')).toHaveLength(7)
    expect(screen.getByRole('link', { name: 'Télécharger mon CV' }).getAttribute('href'))
      .toBe(`${import.meta.env.BASE_URL}${personalInfo.cvFileName}`)
  })

  it('exposes the mobile menu state and requests it to open', async () => {
    const user = userEvent.setup()
    const { props } = renderNavbar()

    const menuButton = screen.getByRole('button', { name: content.fr.menuOpen })
    expect(menuButton.getAttribute('aria-expanded')).toBe('false')

    await user.click(menuButton)

    expect(props.setMenuOpen).toHaveBeenCalledWith(true)
  })

  it('closes the mobile menu after a navigation link is selected', async () => {
    const user = userEvent.setup()
    const { props } = renderNavbar({ menuOpen: true })

    await user.click(screen.getByRole('link', { name: 'Projets' }))

    expect(props.setMenuOpen).toHaveBeenCalledWith(false)
  })

  it('requests a language change when the language button is selected', async () => {
    const user = userEvent.setup()
    const { props } = renderNavbar()

    await user.click(screen.getByRole('button', { name: /EN — Passer en anglais/ }))

    expect(props.setLanguage).toHaveBeenCalledWith('en')
  })

  it('delegates theme changes to the supplied handler', async () => {
    const user = userEvent.setup()
    const { props } = renderNavbar()

    await user.click(screen.getByRole('button', { name: /Mode Clair/ }))

    expect(props.toggleTheme).toHaveBeenCalledOnce()
  })
})
