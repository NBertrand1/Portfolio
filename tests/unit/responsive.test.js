import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')

function getMediaBlock(maxWidth) {
  const marker = `@media (max-width: ${maxWidth}px)`
  const start = css.indexOf(marker)
  if (start === -1) return ''

  const openingBrace = css.indexOf('{', start)
  let depth = 0

  for (let index = openingBrace; index < css.length; index += 1) {
    if (css[index] === '{') depth += 1
    if (css[index] === '}') depth -= 1
    if (depth === 0) return css.slice(openingBrace + 1, index)
  }

  return ''
}

function hasRule(block, selector, declaration) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const escapedDeclaration = declaration.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`${escapedSelector}\\s*\\{[^}]*${escapedDeclaration}`).test(block)
}

describe('responsive CSS contracts', () => {
  it('stacks the about section and reduces skills columns at tablet width', () => {
    const tablet = getMediaBlock(900)

    expect(hasRule(tablet, '.about-grid', 'grid-template-columns: 1fr')).toBe(true)
    expect(hasRule(tablet, '.skills-grid', 'grid-template-columns: repeat(2, 1fr)')).toBe(true)
  })

  it('switches navigation and content grids to the mobile layout', () => {
    const mobile = getMediaBlock(760)

    expect(hasRule(mobile, '.menu-toggle', 'display: inline-flex')).toBe(true)
    expect(hasRule(mobile, '.main-nav.is-open', 'display: flex')).toBe(true)
    expect(hasRule(mobile, '.hero-section', 'grid-template-columns: 1fr')).toBe(true)
    expect(hasRule(mobile, '.projects-grid', 'grid-template-columns: 1fr')).toBe(true)
    expect(/\\.skills-grid,\\s*\\.projects-grid\\s*\\{[^}]*grid-template-columns:\\s*1fr/.test(mobile)).toBe(true)
  })

  it('stacks contact fields and actions on narrow screens', () => {
    const narrow = getMediaBlock(600)

    expect(hasRule(narrow, '.contact-form-grid', 'grid-template-columns: 1fr')).toBe(true)
    expect(hasRule(narrow, '.contact-form-actions', 'flex-direction: column')).toBe(true)
  })
})
