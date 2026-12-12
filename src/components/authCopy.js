import { useLocation } from 'react-router-dom'

// Copy shared by the auth pages. German is "du" for members and "Sie" for agencies.
const PANEL = {
  en: {
    titleTop: 'The housing club', titleBottom: 'for expats',
    text: 'You choose the flats. The club applies for you, follows up and arranges the viewings.',
    backgroundAlt: 'Background image', dashboardAlt: 'Dashboard image',
  },
  de: {
    titleTop: 'Der Wohnungsclub', titleBottom: 'für Expats',
    text: 'Du wählst die Wohnungen. Der Club bewirbt sich für dich, hakt nach und organisiert Besichtigungen.',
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
