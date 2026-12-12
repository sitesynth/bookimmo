import React, { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useProfile } from '../../hooks/useProfile.js'
import PhoneField from '../PhoneField.jsx'
import CardArt from '../CardArt.jsx'
import DistrictPicker from './DistrictPicker.jsx'
import DocumentsPanel from './DocumentsPanel.jsx'
import Select from './Select.jsx'
import { countries } from './countries.js'
import { citiesOf } from './cities.js'
import StreetInput from './StreetInput.jsx'
import { Budget, CSS, Chips, Heading, Icon, Label, MoveInDate, Stepper, ui } from './ui.jsx'

const COPY = {
  en: {
    docs: {
      schufa: ['SCHUFA credit check', 'Upload a current SCHUFA or Bonitätsauskunft PDF.'],
      income: ['Income proof', 'Payslips, employment contract, tax assessment or proof of freelance income.'],
      identity: ['Identity document', 'Passport, ID card and, if you have one, your residence permit.'],
      rent_proof: ['Rent payment proof', 'Bank statement or rent payment confirmation.'],
      recommendation: ['Landlord recommendation', 'Reference letter from a previous landlord.'],
    },
        guestTitle: 'Build your application package after signing in',
    guestBody: 'Your profile works like a German rental application folder: self-disclosure, personal details, documents and a reusable base for cover letters.',
    create: 'Create account', login: 'Log in',
    ovTitle: 'Application package overview',
    ovDesc: 'One reusable profile, one set of documents and one introduction that every application can build on.',
    completion: 'Completion', docsReady: 'Documents ready', owner: 'Profile owner', unknown: 'Name not set',
    pkg: 'Package status', pkgOk: 'Ready for applications', pkgNo: 'Key steps still missing',
    wizTitle: 'Complete your package',
    wizDesc: 'Start with the self-disclosure, then personal details and documents, and review everything at the end.',
    s1: '1. Self-disclosure', s2: '2. Personal info', s3: '3. Documents', s4: '4. Review',
    loading: 'Loading profile…',
    moveIn: 'Move-in date', budget: 'Max budget (EUR)', adults: 'Adults', children: 'Children', pets: 'Pets',
    noPets: 'No pets', hasPets: 'Has pets', shared: 'Shared apartment', no: 'No', yes: 'Yes',
    districts: 'Preferred districts', districtsPh: 'Winterhude, Eppendorf, Uhlenhorst',
    about: 'About your household',
    aboutPh: 'Who is moving, why you are relocating, what kind of home you are looking for, and what makes you a reliable tenant.',
    first: 'First name', last: 'Last name', phone: 'Phone', phonePh: 'Phone number', lang: 'Preferred language',
    langs: { de: 'German', en: 'English', fr: 'French', it: 'Italian', nl: 'Dutch' },
    country: 'Country you live in now', city: 'Current city', address: 'Current address', occupation: 'Occupation', employment: 'Employment status', select: 'Select',
    emp: { full_time: 'Full-time employed', part_time: 'Part-time employed', self_employed: 'Self-employed', student: 'Student', retired: 'Retired' },
    income: 'Monthly household net income', nationality: 'Nationality',
    docsOk: 'Your package has the core documents needed for a strong first application.',
    docsMissing: (list) => `Still missing: ${list}.`,
    household: 'Household',
    householdLine: (p) => `${p.adultsCount} adults, ${p.childrenCount} children, pets: ${p.pets === 'yes' ? 'yes' : 'no'}, shared apartment: ${p.sharedApartment === 'yes' ? 'yes' : 'no'}.`,
    identity: 'Identity & work',
    identityLine: (p, emp) => `${p.firstName} ${p.lastName}, ${p.occupation || 'occupation missing'}, ${emp || 'status missing'}, income € ${p.monthlyNetIncome || '—'}.`,
    base: 'Reusable cover letter base',
    basePh: 'Hello, we are looking for a long-term apartment. We have stable income, can provide all relevant documents, and would love to introduce ourselves further.',
    baseNote: 'This template becomes the starting point for each application letter.',
    saveNote: 'Save once, then reuse this package across all applications.',
    saving: 'Saving…', save: 'Save profile', next: 'Save and continue', search: 'Search country', searchCity: 'Type any city', searchJob: 'Type any job', ownCity: 'use this', back: 'Back', perMonth: 'per month',
    saved: 'Profile saved.', saveFail: 'Could not save profile.',
  },
  de: {
    docs: {
      schufa: ['SCHUFA-Auskunft', 'Lade eine aktuelle SCHUFA- bzw. Bonitätsauskunft als PDF hoch.'],
      income: ['Einkommensnachweis', 'Gehaltsabrechnungen, Arbeitsvertrag, Steuerbescheid oder Nachweis über selbstständiges Einkommen.'],
      identity: ['Ausweisdokument', 'Reisepass oder Personalausweis, gegebenenfalls Aufenthaltstitel.'],
      rent_proof: ['Mietzahlungsnachweis', 'Kontoauszug oder Bestätigung über gezahlte Miete.'],
      recommendation: ['Vermieterempfehlung', 'Referenzschreiben eines früheren Vermieters.'],
    },
        guestTitle: 'Erstelle deine Bewerbermappe nach der Anmeldung',
    guestBody: 'Dein Profil funktioniert wie eine deutsche Bewerbermappe: Selbstauskunft, persönliche Angaben, Unterlagen und eine wiederverwendbare Vorlage für Anschreiben.',
    create: 'Konto erstellen', login: 'Anmelden',
    ovTitle: 'Übersicht deiner Bewerbermappe',
    ovDesc: 'Ein wiederverwendbares Profil, ein Satz Unterlagen und eine Vorstellung, auf der jede Bewerbung aufbaut.',
    completion: 'Vollständigkeit', docsReady: 'Unterlagen bereit', owner: 'Profilinhaber', unknown: 'Name fehlt',
    pkg: 'Status der Mappe', pkgOk: 'Bereit für Bewerbungen', pkgNo: 'Wichtige Schritte fehlen noch',
    wizTitle: 'Mappe vervollständigen',
    wizDesc: 'Beginne mit der Selbstauskunft, dann persönliche Angaben und Unterlagen. Zum Schluss prüfst du alles.',
    s1: '1. Selbstauskunft', s2: '2. Persönliche Angaben', s3: '3. Unterlagen', s4: '4. Prüfen',
    loading: 'Profil wird geladen…',
    moveIn: 'Einzugsdatum', budget: 'Max. Budget (EUR)', adults: 'Erwachsene', children: 'Kinder', pets: 'Haustiere',
    noPets: 'Keine Haustiere', hasPets: 'Haustiere vorhanden', shared: 'Wohngemeinschaft', no: 'Nein', yes: 'Ja',
    districts: 'Wunschviertel', districtsPh: 'Winterhude, Eppendorf, Uhlenhorst',
    about: 'Über deinen Haushalt',
    aboutPh: 'Wer zieht ein, warum ziehst du um, was für eine Wohnung suchst du und was macht dich zu einem zuverlässigen Mieter.',
    first: 'Vorname', last: 'Nachname', phone: 'Telefon', phonePh: 'Telefonnummer', lang: 'Bevorzugte Sprache',
    langs: { de: 'Deutsch', en: 'Englisch', fr: 'Französisch', it: 'Italienisch', nl: 'Niederländisch' },
    country: 'Aktuelles Wohnland', city: 'Aktuelle Stadt', address: 'Aktuelle Adresse', occupation: 'Beruf', employment: 'Beschäftigungsstatus', select: 'Auswählen',
    emp: { full_time: 'Vollzeit angestellt', part_time: 'Teilzeit angestellt', self_employed: 'Selbstständig', student: 'Student/in', retired: 'Rentner/in' },
    income: 'Monatliches Haushaltsnettoeinkommen', nationality: 'Staatsangehörigkeit',
    docsOk: 'Deine Mappe enthält die wichtigsten Unterlagen für eine starke erste Bewerbung.',
    docsMissing: (list) => `Es fehlen noch: ${list}.`,
    household: 'Haushalt',
    householdLine: (p) => `${p.adultsCount} Erwachsene, ${p.childrenCount} Kinder, Haustiere: ${p.pets === 'yes' ? 'ja' : 'nein'}, Wohngemeinschaft: ${p.sharedApartment === 'yes' ? 'ja' : 'nein'}.`,
    identity: 'Person & Beruf',
    identityLine: (p, emp) => `${p.firstName} ${p.lastName}, ${p.occupation || 'Beruf fehlt'}, ${emp || 'Status fehlt'}, Einkommen € ${p.monthlyNetIncome || '—'}.`,
    base: 'Wiederverwendbare Vorlage für das Anschreiben',
    basePh: 'Guten Tag, wir suchen eine Wohnung für längere Zeit. Wir haben ein gesichertes Einkommen, können alle relevanten Unterlagen vorlegen und stellen uns gerne persönlich vor.',
    baseNote: 'Diese Vorlage ist der Ausgangspunkt für jedes Anschreiben.',
    saveNote: 'Einmal speichern und die Mappe für alle Bewerbungen wiederverwenden.',
    saving: 'Wird gespeichert…', save: 'Profil speichern', next: 'Speichern und weiter', search: 'Land suchen', searchCity: 'Beliebige Stadt eingeben', searchJob: 'Beliebigen Beruf eingeben', ownCity: 'übernehmen', back: 'Zurück', perMonth: 'im Monat',
    saved: 'Profil gespeichert.', saveFail: 'Profil konnte nicht gespeichert werden.',
  },
}

// like Label, but a plain div: a <label> would forward clicks inside the open list to its button
function PickField({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <span style={{ fontSize: 13, color: ui.muted }}>{label}</span>
      {children}
    </div>
  )
}

// common jobs; any other can be typed in
const JOBS = {
  en: ['Accountant', 'Architect', 'Consultant', 'Designer', 'Doctor', 'Engineer', 'Entrepreneur', 'Lawyer', 'Manager', 'Marketing specialist', 'Nurse', 'Researcher', 'Retired', 'Sales specialist', 'Self-employed', 'Software developer', 'Student', 'Teacher'],
  de: ['Arzt/Ärztin', 'Architektur', 'Beratung', 'Buchhaltung', 'Design', 'Forschung', 'Ingenieurwesen', 'Lehrkraft', 'Management', 'Marketing', 'Pflege', 'Recht', 'Rente', 'Selbstständig', 'Softwareentwicklung', 'Studium', 'Unternehmer/in', 'Vertrieb'],
}

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'de'
}

function SectionCard({ title, description, children, footer = null }) {
  return (
    <section style={{
      padding: 24,
      borderRadius: 24,
      backgroundColor: 'white',
      border: '1px solid rgba(25,26,32,0.08)',
      boxShadow: '0 18px 48px rgba(25,26,32,0.06)',
    }}>
      <h3 style={{ fontFamily: '"Lexend", sans-serif', fontSize: 21, color: 'rgb(25,26,32)' }}>
        {title}
      </h3>
      <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.6, color: 'rgba(25,26,32,0.68)', marginTop: 8 }}>
        {description}
      </p>
      <div style={{ marginTop: 18 }}>
        {children}
      </div>
      {footer ? <div style={{ marginTop: 18 }}>{footer}</div> : null}
    </section>
  )
}

export default function ProfileShell() {
  const location = useLocation()
  const lang = readLang(location.pathname)
  const t = COPY[lang === 'de' ? 'de' : 'en']
  const [currentStep, setCurrentStep] = useState('self')
  const {
    user,
    isAuthenticated,
    loading,
    saving,
    error,
    notice,
    profile,
    setProfile,
    completionPercent,
    documentStats,
    save,
  } = useProfile()

  const stepState = useMemo(() => {
    const selfDone = Boolean(profile.moveInDate && profile.maxBudget && profile.aboutMe && profile.adultsCount)
    const personalDone = Boolean(profile.firstName && profile.lastName && profile.phone && profile.currentAddress && profile.occupation)
    const docsDone = documentStats.readyCount >= 3
    const reviewDone = selfDone && personalDone && docsDone

    return { selfDone, personalDone, docsDone, reviewDone }
  }, [documentStats.readyCount, profile])

  function updateField(key, value) {
    setProfile((prev) => ({ ...prev, [key]: value }))
  }

  const setDocuments = (change) => setProfile((prev) => ({ ...prev, documents: change(prev.documents) }))

  const steps = [['self', t.s1, stepState.selfDone], ['personal', t.s2, stepState.personalDone], ['documents', t.s3, stepState.docsDone], ['review', t.s4, stepState.reviewDone]]
  const at = steps.findIndex(([key]) => key === currentStep)

  async function saveAndContinue() {
    if (await save() && steps[at + 1]) setCurrentStep(steps[at + 1][0])
  }

  if (!isAuthenticated) {
    return (
      <section style={{
        padding: 28,
        borderRadius: 28,
        backgroundColor: 'white',
        border: '1px solid rgba(25,26,32,0.08)',
        boxShadow: '0 18px 48px rgba(25,26,32,0.06)',
      }}>
        <CardArt name="folder" />
        <h2 style={{ fontFamily: '"Lexend", sans-serif', fontSize: 28, color: 'rgb(25,26,32)' }}>
          {t.guestTitle}
        </h2>
        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 15, lineHeight: 1.65, color: 'rgba(25,26,32,0.68)', marginTop: 12, maxWidth: 720 }}>
          {t.guestBody}
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 28 }}>
          <Link
            to={`/${lang}/sign-up`}
            style={{
              textDecoration: 'none',
              borderRadius: 4,
              padding: '12px 22px',
              backgroundColor: 'rgb(25,26,32)',
              color: 'rgb(245,245,245)',
              fontFamily: '"Lexend", sans-serif',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {t.create}
          </Link>
          <Link
            to={`/${lang}/log-in`}
            style={{
              textDecoration: 'none',
              borderRadius: 4,
              padding: '12px 22px',
              border: '1px solid rgba(25,26,32,0.12)',
              backgroundColor: 'white',
              color: 'rgb(25,26,32)',
              fontFamily: '"Lexend", sans-serif',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {t.login}
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <SectionCard
        title={t.ovTitle}
        description={t.ovDesc}
      >
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
        }}>
          {[
            { label: t.completion, value: `${completionPercent}%` },
            { label: t.docsReady, value: `${documentStats.readyCount}/${documentStats.requiredCount}` },
            { label: t.owner, value: [profile.firstName, profile.lastName].filter(Boolean).join(' ') || t.unknown },
            { label: t.pkg, value: completionPercent >= 75 ? t.pkgOk : t.pkgNo },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: 18,
                borderRadius: 18,
                backgroundColor: 'rgb(248,246,241)',
                border: '1px solid rgba(25,26,32,0.06)',
              }}
            >
              <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 12, color: 'rgba(25,26,32,0.5)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {item.label}
              </p>
              <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 20, fontWeight: 700, color: 'rgb(25,26,32)', marginTop: 8 }}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title={t.wizTitle}
        description={t.wizDesc}
      >
        <div className="pk">
          <style>{CSS}</style>
          <nav className="pk-steps">
            {steps.map(([key, label, done], index) => (
              <button key={key} type="button" className="pk-step" aria-current={currentStep === key ? 'step' : undefined} onClick={() => setCurrentStep(key)}>
                <span className="pk-num">{done ? <Icon name="check" size={16} color={currentStep === key ? '#fff' : ui.ok} /> : index + 1}</span>
                <span>{label.replace(/^\d\.\s*/, '')}</span>
              </button>
            ))}
          </nav>

          <div style={{ marginTop: 20 }}>
            {loading ? <p style={{ fontSize: 14, color: ui.muted }}>{t.loading}</p> : null}

            {!loading && currentStep === 'self' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="pk-two">
                  <div className="pk-block">
                    <Heading icon="calendar">{t.moveIn}</Heading>
                    <MoveInDate value={profile.moveInDate} onChange={(value) => updateField('moveInDate', value)} lang={lang} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
                    <div className="pk-block">
                      <Heading icon="wallet">{t.budget}</Heading>
                      <Budget value={profile.maxBudget} onChange={(value) => updateField('maxBudget', value)} lang={lang} hint={t.perMonth} />
                    </div>
                    <div className="pk-block">
                      <Heading icon="people">{t.household}</Heading>
                      <Stepper label={t.adults} value={profile.adultsCount} min={1} max={4} onChange={(value) => updateField('adultsCount', value)} />
                      <Stepper label={t.children} value={profile.childrenCount} min={0} max={3} onChange={(value) => updateField('childrenCount', value)} />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                        <button type="button" className="pk-chip" aria-pressed={profile.pets === 'yes'} onClick={() => updateField('pets', profile.pets === 'yes' ? 'no' : 'yes')}><Icon name="paw" size={16} />{t.hasPets}</button>
                        <button type="button" className="pk-chip" aria-pressed={profile.sharedApartment === 'yes'} onClick={() => updateField('sharedApartment', profile.sharedApartment === 'yes' ? 'no' : 'yes')}><Icon name="home" size={16} />{t.shared}</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pk-block">
                  <Heading icon="pin">{t.districts}</Heading>
                  <DistrictPicker value={profile.preferredDistricts} onChange={(value) => updateField('preferredDistricts', value)} lang={lang} />
                </div>

                <div className="pk-block">
                  <Heading icon="letter" aside={profile.aboutMe.length || null}>{t.about}</Heading>
                  <textarea className="pk-input" aria-label={t.about} value={profile.aboutMe} onChange={(e) => updateField('aboutMe', e.target.value)} style={{ minHeight: 130 }} placeholder={t.aboutPh} />
                </div>
              </div>
            ) : null}

            {!loading && currentStep === 'personal' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="pk-block">
                  <Heading icon="id">{t.identity}</Heading>
                  <div className="pk-two">
                    <Label label={t.first}><input className="pk-input" autoComplete="given-name" value={profile.firstName} onChange={(e) => updateField('firstName', e.target.value)} /></Label>
                    <Label label={t.last}><input className="pk-input" autoComplete="family-name" value={profile.lastName} onChange={(e) => updateField('lastName', e.target.value)} /></Label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}><span style={{ fontSize: 13, color: ui.muted }}>{t.phone}</span><PhoneField value={profile.phone} onChange={(value) => updateField('phone', value)} style={{ width: '100%', minHeight: 48, padding: '12px 14px', borderRadius: ui.radius, border: `1px solid ${ui.line}`, fontSize: 14, backgroundColor: 'white' }} placeholder={t.phonePh} search={t.search} countryCodeHint={profile.currentCountry || 'DE'} /></div>
                    <PickField label={t.nationality}><Select label={t.nationality} value={profile.nationality} options={countries(lang)} onChange={(value) => updateField('nationality', value)} placeholder={t.select} search={t.search} /></PickField>
                    <PickField label={t.country}><Select label={t.country} value={profile.currentCountry} options={countries(lang).map((item) => ({ value: item.code, label: item.label }))} onChange={(value) => { updateField('currentCountry', value); if (value !== profile.currentCountry) updateField('currentCity', '') }} placeholder={t.select} search={t.search} /></PickField>
                    <PickField label={t.city}><Select label={t.city} value={profile.currentCity} options={citiesOf(profile.currentCountry)} onChange={(value) => updateField('currentCity', value)} placeholder={t.select} search={t.searchCity} custom={t.ownCity} /></PickField>
                    <div style={{ gridColumn: '1 / -1' }}><PickField label={t.address}><StreetInput label={t.address} value={profile.currentAddress} onChange={(value) => updateField('currentAddress', value)} city={profile.currentCity} country={profile.currentCountry || 'DE'} /></PickField></div>
                    <PickField label={t.occupation}><Select label={t.occupation} value={profile.occupation} options={JOBS[lang === 'de' ? 'de' : 'en'].map((name) => ({ value: name, label: name }))} onChange={(value) => updateField('occupation', value)} placeholder={t.select} search={t.searchJob} custom={t.ownCity} /></PickField>
                    <Label label={t.income}><input className="pk-input" inputMode="numeric" value={profile.monthlyNetIncome} onChange={(e) => updateField('monthlyNetIncome', e.target.value.replace(/\D/g, ''))} /></Label>
                  </div>
                </div>
                <div className="pk-block" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <Chips label={t.employment} value={profile.employmentStatus} onChange={(value) => updateField('employmentStatus', value)} options={Object.entries(t.emp)} />
                  <Chips label={t.lang} value={profile.preferredLanguage} onChange={(value) => updateField('preferredLanguage', value)} options={Object.entries(t.langs)} />
                </div>
              </div>
            ) : null}

            {!loading && currentStep === 'documents' ? (
              <DocumentsPanel labels={t.docs} documents={profile.documents} onChange={setDocuments} applicants={Number(profile.adultsCount)} lang={lang} />
            ) : null}

            {!loading && currentStep === 'review' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="pk-two">
                  <div className="pk-block">
                    <Heading icon="people">{t.household}</Heading>
                    <p style={{ fontSize: 14, lineHeight: 1.7 }}>{t.householdLine(profile)}</p>
                  </div>
                  <div className="pk-block">
                    <Heading icon="id">{t.identity}</Heading>
                    <p style={{ fontSize: 14, lineHeight: 1.7 }}>{t.identityLine(profile, t.emp[profile.employmentStatus])}</p>
                  </div>
                </div>
                <div className="pk-block">
                  <Heading icon="receipt" aside={profile.documents.length || null}>{t.s3.replace(/^\d\.\s*/, '')}</Heading>
                  {Object.entries(t.docs).map(([category, [title]]) => {
                    const files = profile.documents.filter((doc) => doc.category === category)
                    return (
                      <div key={category} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderTop: `1px solid ${ui.line}` }}>
                        <Icon name={files.length ? 'check' : 'upload'} size={16} color={files.length ? ui.ok : ui.muted} />
                        <div style={{ minWidth: 0, fontSize: 13, lineHeight: 1.6, overflowWrap: 'anywhere' }}>
                          <b>{title}</b>
                          <div style={{ color: ui.muted }}>{files.length ? files.map((doc) => doc.name).join(', ') : '—'}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <p style={{ fontSize: 13, color: ui.muted }}>
                  {documentStats.isReady ? t.docsOk : t.docsMissing(documentStats.missingCategories.map((c) => t.docs[c]?.[0] || c).join(', '))}
                </p>
                <div className="pk-block">
                  <Heading icon="letter">{t.base}</Heading>
                  <textarea className="pk-input" aria-label={t.base} value={profile.coverLetterTemplate} onChange={(e) => updateField('coverLetterTemplate', e.target.value)} style={{ minHeight: 170 }} placeholder={t.basePh} />
                  <p style={{ fontSize: 13, color: ui.muted, marginTop: 10 }}>{t.baseNote}</p>
                </div>
              </div>
            ) : null}
          </div>

          {(error || notice) ? (
            <div role="status" style={{ marginTop: 18, padding: '12px 14px', borderRadius: ui.radius, backgroundColor: error ? 'rgba(192,57,43,0.08)' : 'rgba(39,174,96,0.08)', color: error ? '#c0392b' : ui.ok, fontSize: 13 }}>
              {error === 'Could not save profile.' ? t.saveFail : notice === 'Bewerbermappe profile saved.' && !error ? t.saved : (error || notice)}
            </div>
          ) : null}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 18 }}>
            {at > 0 ? <button type="button" className="pk-ghost" onClick={() => setCurrentStep(steps[at - 1][0])}>← {t.back}</button> : <span style={{ fontSize: 13, color: ui.muted }}>{t.saveNote}</span>}
            <button type="button" className="pk-primary" onClick={saveAndContinue} disabled={saving || loading}>
              {saving ? t.saving : steps[at + 1] ? `${t.next} →` : t.save}
            </button>
          </div>
        </div>
      </SectionCard>
    </>
  )
}
