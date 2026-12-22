import { describe, expect, it } from 'vitest'
import { buildMailtoUrl } from '../../../src/utils/contact'

describe('buildMailtoUrl', () => {
  it('encodes the subject and multiline message without losing contact details', () => {
    const result = buildMailtoUrl(
      'contact@example.com',
      'Prise de contact & collaboration',
      'Nom : Camille Exemple\nE-mail : camille@example.com\n\nBonjour, portfolio.',
    )

    expect(result).toBe(
      'mailto:contact@example.com?subject=Prise%20de%20contact%20%26%20collaboration&body=Nom%20%3A%20Camille%20Exemple%0AE-mail%20%3A%20camille%40example.com%0A%0ABonjour%2C%20portfolio.',
    )
  })
})
