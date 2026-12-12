import React, { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useProfile } from '../../hooks/useProfile.js'
import PhoneField from '../PhoneField.jsx'
import CardArt from '../CardArt.jsx'

const INPUT = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 14,
  border: '1px solid rgba(25,26,32,0.12)',
  backgroundColor: 'white',
  fontFamily: '"Lexend", sans-serif',
  fontSize: 14,
  color: 'rgb(25,26,32)',
  outline: 'none',
}

const COPY = {
  en: {
    docs: {
      schufa: ['SCHUFA credit check', 'Upload a current SCHUFA or Bonitätsauskunft PDF.'],
      income: ['Income proof', 'Payslips, salary statement or freelance income proof.'],
      identity: ['Identity document', 'Passport or ID card metadata for the package.'],
      rent_proof: ['Rent payment proof', 'Bank statement or rent payment confirmation.'],
      recommendation: ['Landlord recommendation', 'Reference letter from a previous landlord.'],
    },
    upload: 'Upload file', remove: 'Remove', missing: 'Missing',
    guestTitle: 'Build your application package after signing in',
    guestBody: 'Your profile works like a German rental application folder: self-disclosure, personal details, documents and a reusable base for cover letters.',
    create: 'Create account', login: 'Log in',
    ovTitle: 'Application package overview',
    ovDesc: 'One reusable profile, one set of documents and one introduction that every application can build on.',
    completion: 'Completion', docsReady: 'Documents ready', owner: 'Profile owner', unknown: 'Unknown',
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
    city: 'Current city', address: 'Current address', occupation: 'Occupation', employment: 'Employment status', select: 'Select',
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
    saving: 'Saving…', save: 'Save profile',
    saved: 'Profile saved.', saveFail: 'Could not save profile.',
  },
  de: {
    docs: {
      schufa: ['SCHUFA-Auskunft', 'Lade eine aktuelle SCHUFA- bzw. Bonitätsauskunft als PDF hoch.'],
      income: ['Einkommensnachweis', 'Gehaltsabrechnungen, Gehaltsbescheinigung oder Nachweis über freiberufliches Einkommen.'],
      identity: ['Ausweisdokument', 'Reisepass oder Personalausweis für die Mappe.'],
      rent_proof: ['Mietzahlungsnachweis', 'Kontoauszug oder Bestätigung über gezahlte Miete.'],
      recommendation: ['Vermieterempfehlung', 'Referenzschreiben eines früheren Vermieters.'],
    },
    upload: 'Datei hochladen', remove: 'Entfernen', missing: 'Fehlt',
    guestTitle: 'Erstelle deine Bewerbermappe nach der Anmeldung',
    guestBody: 'Dein Profil funktioniert wie eine deutsche Bewerbermappe: Selbstauskunft, persönliche Angaben, Unterlagen und eine wiederverwendbare Vorlage für Anschreiben.',
    create: 'Konto erstellen', login: 'Anmelden',
    ovTitle: 'Übersicht deiner Bewerbermappe',
    ovDesc: 'Ein wiederverwendbares Profil, ein Satz Unterlagen und eine Vorstellung, auf der jede Bewerbung aufbaut.',
    completion: 'Vollständigkeit', docsReady: 'Unterlagen bereit', owner: 'Profilinhaber', unknown: 'Unbekannt',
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
    city: 'Aktuelle Stadt', address: 'Aktuelle Adresse', occupation: 'Beruf', employment: 'Beschäftigungsstatus', select: 'Auswählen',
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
    saving: 'Wird gespeichert…', save: 'Profil speichern',
    saved: 'Profil gespeichert.', saveFail: 'Profil konnte nicht gespeichert werden.',
  },
}

function readLang(pathname) {
  return /^\/(de|en|fr|it|nl)(\/|$)/.exec(pathname)?.[1] || 'de'
}

function Field({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.62)' }}>
        {label}
      </span>
      {children}
    </label>
  )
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

function StepPill({ active, done, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: active ? '1px solid rgb(25,26,32)' : '1px solid rgba(25,26,32,0.08)',
        borderRadius: 4,
        padding: '11px 18px',
        backgroundColor: active ? 'rgb(25,26,32)' : done ? 'rgba(255,184,0,0.14)' : 'white',
        color: active ? 'rgb(245,245,245)' : 'rgb(25,26,32)',
        fontFamily: '"Lexend", sans-serif',
        fontSize: 13,
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}

function DocumentRow({ item, onUpload, onRemove, t }) {
  return (
    <div style={{
      padding: 18,
      borderRadius: 18,
      backgroundColor: 'rgb(248,246,241)',
      border: '1px solid rgba(25,26,32,0.06)',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
    }}>
      <div>
        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 16, fontWeight: 600, color: 'rgb(25,26,32)' }}>
          {item.label}
        </p>
        <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, lineHeight: 1.6, color: 'rgba(25,26,32,0.62)', marginTop: 6 }}>
          {item.hint}
        </p>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{
          display: 'inline-flex',
          alignItems: 'center',
          borderRadius: 4,
          padding: '12px 22px',
          backgroundColor: 'rgb(25,26,32)',
          color: 'rgb(245,245,245)',
          fontFamily: '"Lexend", sans-serif',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}>
          {t.upload}
          <input type="file" onChange={onUpload} style={{ display: 'none' }} />
        </label>

        {item.document ? (
          <>
            <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.72)' }}>
              {item.document.name}
            </span>
            <button
              type="button"
              onClick={onRemove}
              style={{
                border: '1px solid rgba(25,26,32,0.12)',
                borderRadius: 4,
                padding: '12px 22px',
                backgroundColor: 'white',
                color: 'rgb(25,26,32)',
                fontFamily: '"Lexend", sans-serif',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {t.remove}
            </button>
          </>
        ) : (
          <span style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.52)' }}>
            {t.missing}
          </span>
        )}
      </div>
    </div>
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

  function handleUpload(category, event) {
    const file = event.target.files?.[0]
    if (!file) return

    setProfile((prev) => {
      const remaining = prev.documents.filter((item) => item.category !== category)
      return {
        ...prev,
        documents: [
          ...remaining,
          {
            id: `${category}-${Date.now()}`,
            category,
            name: file.name,
            size: file.size,
            type: file.type || 'application/octet-stream',
            uploadedAt: new Date().toISOString(),
          },
        ],
      }
    })
    event.target.value = ''
  }

  function removeDocument(category) {
    setProfile((prev) => ({
      ...prev,
      documents: prev.documents.filter((item) => item.category !== category),
    }))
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

  const documentsByCategory = new Map(profile.documents.map((item) => [item.category, item]))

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
            { label: t.owner, value: user?.email || t.unknown },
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
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <StepPill active={currentStep === 'self'} done={stepState.selfDone} onClick={() => setCurrentStep('self')}>{t.s1}</StepPill>
          <StepPill active={currentStep === 'personal'} done={stepState.personalDone} onClick={() => setCurrentStep('personal')}>{t.s2}</StepPill>
          <StepPill active={currentStep === 'documents'} done={stepState.docsDone} onClick={() => setCurrentStep('documents')}>{t.s3}</StepPill>
          <StepPill active={currentStep === 'review'} done={stepState.reviewDone} onClick={() => setCurrentStep('review')}>{t.s4}</StepPill>
        </div>

        <div style={{ marginTop: 20 }}>
          {loading ? (
            <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, color: 'rgba(25,26,32,0.62)' }}>
              {t.loading}
            </p>
          ) : null}

          {!loading && currentStep === 'self' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                <Field label={t.moveIn}>
                  <input type="date" value={profile.moveInDate} onChange={(e) => updateField('moveInDate', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.budget}>
                  <input type="number" min="0" value={profile.maxBudget} onChange={(e) => updateField('maxBudget', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.adults}>
                  <select value={profile.adultsCount} onChange={(e) => updateField('adultsCount', e.target.value)} style={INPUT}>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4+</option>
                  </select>
                </Field>
                <Field label={t.children}>
                  <select value={profile.childrenCount} onChange={(e) => updateField('childrenCount', e.target.value)} style={INPUT}>
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3+</option>
                  </select>
                </Field>
                <Field label={t.pets}>
                  <select value={profile.pets} onChange={(e) => updateField('pets', e.target.value)} style={INPUT}>
                    <option value="no">{t.noPets}</option>
                    <option value="yes">{t.hasPets}</option>
                  </select>
                </Field>
                <Field label={t.shared}>
                  <select value={profile.sharedApartment} onChange={(e) => updateField('sharedApartment', e.target.value)} style={INPUT}>
                    <option value="no">{t.no}</option>
                    <option value="yes">{t.yes}</option>
                  </select>
                </Field>
                <Field label={t.districts}>
                  <input value={profile.preferredDistricts} onChange={(e) => updateField('preferredDistricts', e.target.value)} placeholder={t.districtsPh} style={INPUT} />
                </Field>
              </div>

              <Field label={t.about}>
                <textarea value={profile.aboutMe} onChange={(e) => updateField('aboutMe', e.target.value)} style={{ ...INPUT, minHeight: 140, resize: 'vertical' }} placeholder={t.aboutPh} />
              </Field>
            </div>
          ) : null}

          {!loading && currentStep === 'personal' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                <Field label={t.first}>
                  <input value={profile.firstName} onChange={(e) => updateField('firstName', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.last}>
                  <input value={profile.lastName} onChange={(e) => updateField('lastName', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.phone}>
                  <PhoneField
                    value={profile.phone}
                    onChange={(value) => updateField('phone', value)}
                    style={INPUT}
                    placeholder={t.phonePh}
                  />
                </Field>
                <Field label={t.lang}>
                  <select value={profile.preferredLanguage} onChange={(e) => updateField('preferredLanguage', e.target.value)} style={INPUT}>
                    <option value="de">{t.langs.de}</option>
                    <option value="en">{t.langs.en}</option>
                    <option value="fr">{t.langs.fr}</option>
                    <option value="it">{t.langs.it}</option>
                    <option value="nl">{t.langs.nl}</option>
                  </select>
                </Field>
                <Field label={t.city}>
                  <input value={profile.currentCity} onChange={(e) => updateField('currentCity', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.address}>
                  <input value={profile.currentAddress} onChange={(e) => updateField('currentAddress', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.occupation}>
                  <input value={profile.occupation} onChange={(e) => updateField('occupation', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.employment}>
                  <select value={profile.employmentStatus} onChange={(e) => updateField('employmentStatus', e.target.value)} style={INPUT}>
                    <option value="">{t.select}</option>
                    <option value="full_time">{t.emp.full_time}</option>
                    <option value="part_time">{t.emp.part_time}</option>
                    <option value="self_employed">{t.emp.self_employed}</option>
                    <option value="student">{t.emp.student}</option>
                    <option value="retired">{t.emp.retired}</option>
                  </select>
                </Field>
                <Field label={t.income}>
                  <input type="number" min="0" value={profile.monthlyNetIncome} onChange={(e) => updateField('monthlyNetIncome', e.target.value)} style={INPUT} />
                </Field>
                <Field label={t.nationality}>
                  <input value={profile.nationality} onChange={(e) => updateField('nationality', e.target.value)} style={INPUT} />
                </Field>
              </div>
            </div>
          ) : null}

          {!loading && currentStep === 'documents' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{
                padding: 16,
                borderRadius: 18,
                backgroundColor: documentStats.isReady ? 'rgba(39,174,96,0.08)' : 'rgba(255,184,0,0.12)',
                color: 'rgb(25,26,32)',
              }}>
                <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.6 }}>
                  {documentStats.isReady
                    ? t.docsOk
                    : t.docsMissing(documentStats.missingCategories.map((c) => t.docs[c]?.[0] || c).join(', '))}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                {Object.keys(t.docs).map((category) => ({ category, label: t.docs[category][0], hint: t.docs[category][1] })).map((item) => (
                  <DocumentRow
                    t={t}
                    key={item.category}
                    item={{ ...item, document: documentsByCategory.get(item.category) }}
                    onUpload={(event) => handleUpload(item.category, event)}
                    onRemove={() => removeDocument(item.category)}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {!loading && currentStep === 'review' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                <div style={{ padding: 18, borderRadius: 18, backgroundColor: 'rgb(248,246,241)', border: '1px solid rgba(25,26,32,0.06)' }}>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 17, fontWeight: 600, color: 'rgb(25,26,32)' }}>
                    {t.household}
                  </p>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.7, color: 'rgba(25,26,32,0.7)', marginTop: 10 }}>
                    {t.householdLine(profile)}
                  </p>
                </div>

                <div style={{ padding: 18, borderRadius: 18, backgroundColor: 'rgb(248,246,241)', border: '1px solid rgba(25,26,32,0.06)' }}>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 17, fontWeight: 600, color: 'rgb(25,26,32)' }}>
                    {t.identity}
                  </p>
                  <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 14, lineHeight: 1.7, color: 'rgba(25,26,32,0.7)', marginTop: 10 }}>
                    {t.identityLine(profile, t.emp[profile.employmentStatus])}
                  </p>
                </div>
              </div>

              <Field label={t.base}>
                <textarea
                  value={profile.coverLetterTemplate}
                  onChange={(e) => updateField('coverLetterTemplate', e.target.value)}
                  style={{ ...INPUT, minHeight: 170, resize: 'vertical' }}
                  placeholder={t.basePh}
                />
              </Field>

              <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.56)' }}>
                {t.baseNote}
              </p>
            </div>
          ) : null}
        </div>

        {(error || notice) ? (
          <div style={{
            marginTop: 18,
            padding: '12px 14px',
            borderRadius: 14,
            backgroundColor: error ? 'rgba(192,57,43,0.08)' : 'rgba(39,174,96,0.08)',
            color: error ? '#c0392b' : '#1f7a44',
            fontFamily: '"Lexend", sans-serif',
            fontSize: 13,
          }}>
            {error === 'Could not save profile.' ? t.saveFail : notice === 'Bewerbermappe profile saved.' && !error ? t.saved : (error || notice)}
          </div>
        ) : null}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 18 }}>
          <p style={{ fontFamily: '"Lexend", sans-serif', fontSize: 13, color: 'rgba(25,26,32,0.56)' }}>
            {t.saveNote}
          </p>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            style={{
              border: 'none',
              borderRadius: 4,
              padding: '12px 22px',
              backgroundColor: 'rgb(25,26,32)',
              color: 'rgb(245,245,245)',
              fontFamily: '"Lexend", sans-serif',
              fontSize: 13,
              fontWeight: 600,
              cursor: saving ? 'default' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? t.saving : t.save}
          </button>
        </div>
      </SectionCard>
    </>
  )
}
