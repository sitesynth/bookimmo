// Internal link that stays in the language of the current page.
export function langHref(page) {
  const lang = /^\/de(\/|$)/.test(window.location.pathname) ? 'de' : 'en'
  return `/${lang}/${page}`
}
