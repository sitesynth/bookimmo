import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import * as CookieConsent from 'vanilla-cookieconsent'
import 'vanilla-cookieconsent/dist/cookieconsent.css'

// Ready-made consent banner (vanilla-cookieconsent). Today there are only necessary cookies;
// analytics or marketing go into `categories` below and load only after consent.
const translation = (lang) => {
  const de = lang === 'de'
  const policy = `<a href="/${lang}/privacy-policy">${de ? 'Datenschutz' : 'Privacy policy'}</a>`
  return {
    consentModal: {
      title: 'Cookies',
      description: de
        ? `Nur notwendige Cookies: für die Anmeldung und für diesen Hinweis. Kein Tracking, keine Werbung. ${policy}`
        : `Only necessary cookies: for signing in and for this notice. No tracking, no ads. ${policy}`,
      acceptAllBtn: 'OK',
      showPreferencesBtn: 'Details',
    },
    preferencesModal: {
      title: de ? 'Cookie-Einstellungen' : 'Cookie settings',
      savePreferencesBtn: de ? 'Speichern' : 'Save',
      closeIconLabel: de ? 'Schließen' : 'Close',
      sections: [
        {
          title: de ? 'Notwendig' : 'Necessary',
          description: de
            ? 'Cookies für die Anmeldung und für diesen Hinweis. Gemerkte Wohnungen und Suchen können im Speicher deines Browsers liegen.'
            : 'Cookies for signing in and for this notice. Saved flats and searches may be kept in your browser’s storage.',
          linkedCategory: 'necessary',
        },
      ],
    },
  }
}

const readLang = (pathname) => (/^\/de(\/|$)/.test(pathname) ? 'de' : /^\/(en|fr|it|nl)(\/|$)/.test(pathname) ? 'en' : '')

export default function CookieNotice() {
  const lang = readLang(useLocation().pathname)

  useEffect(() => {
    // wait for the language redirect, so the banner is not first drawn in the wrong language
    if (!lang) return
    CookieConsent.run({
      guiOptions: { consentModal: { layout: 'box', position: 'bottom left' } },
      categories: { necessary: { enabled: true, readOnly: true } },
      language: { default: lang, translations: { en: translation('en'), de: translation('de') } },
    }).then(() => CookieConsent.setLanguage(lang))
  }, [lang])

  return (
    <style>{`
      #cc-main {
        --cc-font-family: "Lexend", sans-serif;
        --cc-bg: #fff;
        --cc-primary-color: rgb(25,26,32);
        --cc-secondary-color: rgba(25,26,32,0.66);
        --cc-link-color: rgb(25,26,32);
        --cc-btn-primary-bg: rgb(255,102,37);
        --cc-btn-primary-border-color: rgb(255,102,37);
        --cc-btn-primary-hover-bg: rgb(230,88,26);
        --cc-btn-primary-hover-border-color: rgb(230,88,26);
        --cc-btn-border-radius: 4px;
        --cc-modal-border-radius: 16px;
        --cc-z-index: 2000;
      }
    `}</style>
  )
}
