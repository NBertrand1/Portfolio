export function getInitialLanguage(pathname, baseUrl) {
  return pathname.startsWith(`${baseUrl}en`) ? 'en' : 'fr'
}

export function getLanguageDestination(language, baseUrl) {
  return language === 'en' ? `${baseUrl}en/` : baseUrl
}
