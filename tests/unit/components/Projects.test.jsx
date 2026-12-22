// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Projects from '../../../src/components/Projects'
import { content, projects } from '../../../src/data/portfolioData'

describe('Projects', () => {
  it('renders all six projects with their source links in French', () => {
    render(<Projects projects={projects} t={content.fr} language="fr" />)

    const articles = screen.getAllByRole('article')
    expect(articles).toHaveLength(6)
    expect(screen.getByRole('heading', { name: content.fr.projectsTitle })).toBeTruthy()
    expect(within(articles[0]).getByRole('heading', {
      name: 'Gestion des projets urbains — CUY',
    })).toBeTruthy()
    expect(screen.getAllByRole('link', { name: content.fr.code })).toHaveLength(6)
  })

  it('renders translated project categories and descriptions in English', () => {
    render(<Projects projects={projects} t={content.en} language="en" />)

    expect(screen.getByText('Web application · Internship')).toBeTruthy()
    expect(screen.getByText(content.en.projectsIntro)).toBeTruthy()
    expect(screen.getAllByRole('link', { name: content.en.code })).toHaveLength(6)
  })

  it('opens external project repositories safely in a new tab', () => {
    render(<Projects projects={projects} t={content.fr} language="fr" />)

    const links = screen.getAllByRole('link', { name: content.fr.code })
    links.forEach((link, index) => {
      expect(link.getAttribute('href')).toBe(projects[index].url)
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('rel')).toContain('noopener')
      expect(link.getAttribute('rel')).toContain('noreferrer')
    })
  })
})
