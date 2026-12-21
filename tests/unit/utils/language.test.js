import { describe, expect, it } from 'vitest'
import { getInitialLanguage, getLanguageDestination } from '../../../src/utils/language'

describe('language routing', () => {
  it('detects the French and English entry paths under the GitHub Pages base URL', () => {
    expect(getInitialLanguage('/Portfolio/', '/Portfolio/')).toBe('fr')
    expect(getInitialLanguage('/Portfolio/en/', '/Portfolio/')).toBe('en')
  })

  it('builds the correct destination for both language switches', () => {
    expect(getLanguageDestination('en', '/Portfolio/')).toBe('/Portfolio/en/')
    expect(getLanguageDestination('fr', '/Portfolio/')).toBe('/Portfolio/')
  })

  it('supports a root deployment base URL', () => {
    expect(getInitialLanguage('/en/', '/')).toBe('en')
    expect(getLanguageDestination('en', '/')).toBe('/en/')
  })
})
