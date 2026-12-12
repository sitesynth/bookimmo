import { useLocation } from 'react-router-dom'

// Copy shared by the auth pages. German is "du" for members and "Sie" for agencies.
const PANEL = {
  en: {
    titleTop: 'All the best property', titleBottom: 'listing on BookImmo',
    text: 'Get the best from bookmarks, search, filters and other tools to make your property search easier.',
    backgroundAlt: 'Background image', dashboardAlt: 'Dashboard image',
  },
  de: {
    titleTop: 'Die besten Immobilienangebote', titleBottom: 'auf BookImmo',
    text: 'Hol das Beste aus Merkliste, Suche, Filtern und weiteren Tools heraus und mach dir die Wohnungssuche leichter.',
    backgroundAlt: 'Hintergrundbild', dashboardAlt: 'Bild des Dashboards',
  },
}

const PANEL_AGENCY_DE = {
  ...PANEL.de,
  text: 'Holen Sie das Beste aus Merkliste, Suche, Filtern und weiteren Tools heraus und machen Sie sich die Immobiliensuche leichter.',
}

export function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'en'
}

export function useAuthCopy(portal = 'client') {
  const { pathname } = useLocation()
  const lang = readLang(pathname)
  const panel = lang !== 'de' ? PANEL.en : portal === 'agent' ? PANEL_AGENCY_DE : PANEL.de
  return { lang, panel }
}
