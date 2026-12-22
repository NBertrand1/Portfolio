// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../../src/App'

describe('App integration', () => {
  it('renders the French portfolio structure and all main sections', () => {
    window.history.replaceState({}, '', '/Portfolio/')
    render(<App />)

    expect(screen.getByRole('link', { name: 'Aller au contenu principal' }).getAttribute('href'))
      .toBe('#main-content')
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeTruthy()

    for (const sectionId of ['main-content', 'home', 'about', 'skills', 'projects', 'contact']) {
      expect(document.getElementById(sectionId)).not.toBeNull()
    }

    expect(screen.getAllByRole('article')).toHaveLength(9)
    expect(screen.getByText('Échangeons ensemble')).toBeTruthy()
  })

  it('supports the skip link and mobile navigation interactions', async () => {
    const user = userEvent.setup()
    render(<App />)

    const skipLink = screen.getByRole('link', { name: 'Aller au contenu principal' })
    expect(skipLink.getAttribute('href')).toBe('#main-content')

    const menuButton = screen.getByRole('button', { name: 'Ouvrir le menu de navigation' })
    await user.click(menuButton)
    expect(menuButton.getAttribute('aria-expanded')).toBe('true')

    const projectsLink = screen.getByRole('navigation', { name: 'Navigation principale' })
      .querySelector('a[href="#projects"]')
    await user.click(projectsLink)

    expect(screen.getByRole('button', { name: 'Ouvrir le menu de navigation' })
      .getAttribute('aria-expanded')).toBe('false')
  })

  it('toggles the theme and persists the selection', async () => {
    const user = userEvent.setup()
    render(<App />)

    const themeButton = screen.getByRole('button', { name: /Mode Clair/ })
    await user.click(themeButton)

    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(window.localStorage.getItem('portfolio-theme')).toBe('light')
  })
})
