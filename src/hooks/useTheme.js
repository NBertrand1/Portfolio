import { useState, useEffect } from 'react'

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'

    try {
      const saved = window.localStorage.getItem('portfolio-theme')
      if (saved === 'light' || saved === 'dark') return saved
    } catch {
      // Continue with the system preference when storage is unavailable.
    }

    return window.matchMedia?.('(prefers-color-scheme: light)')?.matches
      ? 'light'
      : 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)

    try {
      window.localStorage.setItem('portfolio-theme', theme)
    } catch {
      // Keep the theme functional when storage is unavailable.
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return { theme, toggleTheme }
}
