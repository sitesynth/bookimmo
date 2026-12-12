import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api.js'
import { useAuthUser } from './useAuthUser.js'

const DEFAULT_PROFILE = {
  firstName: '',
  lastName: '',
  phone: '',
  preferredLanguage: 'en',
  currentCity: '',
  currentCountry: '',
  currentAddress: '',
  moveInDate: '',
  maxBudget: '',
  aboutMe: '',
  occupation: '',
  employmentStatus: '',
  monthlyNetIncome: '',
  adultsCount: '1',
  childrenCount: '0',
  pets: 'no',
  sharedApartment: 'no',
  nationality: '',
  profileImage: '',
  preferredDistricts: '',
  coverLetterTemplate: '',
  documents: [],
}

function normalizeDocuments(value) {
  if (!Array.isArray(value)) return []

  return value
    .map((item, index) => ({
      id: item?.id || `doc-${index}-${item?.name || 'file'}`,
      category: item?.category || 'extra',
      applicant: item?.applicant || 1,
      parts: item?.parts || 0,
      name: item?.name || 'Document',
      size: item?.size || 0,
      type: item?.type || 'application/octet-stream',
      uploadedAt: item?.uploadedAt || new Date().toISOString(),
    }))
    .filter((item) => item.name)
}

function normalizeProfile(row = {}) {
  return {
    ...DEFAULT_PROFILE,
    firstName: row.first_name ?? row.firstName ?? '',
    lastName: row.last_name ?? row.lastName ?? '',
    phone: row.phone ?? '',
    preferredLanguage: row.preferred_language ?? row.preferredLanguage ?? 'en',
    currentCity: row.current_city ?? row.currentCity ?? '',
    currentCountry: row.current_country ?? row.currentCountry ?? '',
    currentAddress: row.current_address ?? row.currentAddress ?? '',
    moveInDate: row.move_in_date ?? row.moveInDate ?? '',
    maxBudget: row.max_budget ?? row.maxBudget ?? '',
    aboutMe: row.about_me ?? row.aboutMe ?? '',
    occupation: row.occupation ?? '',
    employmentStatus: row.employment_status ?? row.employmentStatus ?? '',
    monthlyNetIncome: row.monthly_net_income ?? row.monthlyNetIncome ?? '',
    adultsCount: String(row.adults_count ?? row.adultsCount ?? '1'),
    childrenCount: String(row.children_count ?? row.childrenCount ?? '0'),
    pets: row.pets ?? 'no',
    sharedApartment: row.shared_apartment ?? row.sharedApartment ?? 'no',
    nationality: row.nationality ?? '',
    profileImage: row.profile_image ?? row.profileImage ?? '',
    preferredDistricts: row.preferred_districts ?? row.preferredDistricts ?? '',
    coverLetterTemplate: row.cover_letter_template ?? row.coverLetterTemplate ?? '',
    documents: normalizeDocuments(row.documents),
  }
}

function mergeProfiles(primaryRow = {}, metadataRow = {}) {
  return normalizeProfile({
    ...metadataRow,
    ...primaryRow,
    documents: metadataRow.documents ?? primaryRow.documents ?? [],
  })
}

async function loadProfileRow() {
  return apiRequest('/api/profile')
}

async function saveProfileRow(userId, profile) {
  return apiRequest('/api/profile', {
    method: 'PUT',
    body: JSON.stringify({
      id: userId,
      profile: {
        first_name: profile.firstName || null,
        last_name: profile.lastName || null,
        phone: profile.phone || null,
        preferred_language: profile.preferredLanguage || null,
        current_city: profile.currentCity || null,
        current_country: profile.currentCountry || null,
        current_address: profile.currentAddress || null,
        move_in_date: profile.moveInDate || null,
        max_budget: profile.maxBudget ? Number(profile.maxBudget) : null,
        about_me: profile.aboutMe || null,
        occupation: profile.occupation || null,
        employment_status: profile.employmentStatus || null,
        monthly_net_income: profile.monthlyNetIncome || null,
        adults_count: profile.adultsCount ? Number(profile.adultsCount) : null,
        children_count: profile.childrenCount ? Number(profile.childrenCount) : null,
        pets: profile.pets || null,
        shared_apartment: profile.sharedApartment || null,
        nationality: profile.nationality || null,
        profile_image: profile.profileImage || null,
        preferred_districts: profile.preferredDistricts || null,
        cover_letter_template: profile.coverLetterTemplate || null,
        documents: profile.documents || [],
      },
    }),
  })
}

export function useProfile() {
  const { user, loading: authLoading, isAuthenticated } = useAuthUser()
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated || !user) {
      setProfile(DEFAULT_PROFILE)
      setLoading(false)
      setError('')
      return
    }

    let active = true
    setLoading(true)
    setError('')
    setNotice('')

    // documents come from the file store, not from the profile row
    Promise.all([loadProfileRow(), apiRequest('/api/documents').catch(() => ({ documents: [] }))])
      .then(([{ profile: profileRow }, { documents }]) => {
        if (!active) return
        const metadataProfile = user.user_metadata?.profile || {}

        if (profileRow) {
          setProfile({ ...mergeProfiles(profileRow, metadataProfile), documents: normalizeDocuments(documents) })
          setLoading(false)
          return
        }

        setProfile({ ...normalizeProfile(metadataProfile), documents: normalizeDocuments(documents) })
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        const metadataProfile = user.user_metadata?.profile || {}
        setProfile(normalizeProfile(metadataProfile))
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [authLoading, isAuthenticated, user])

  const documentStats = useMemo(() => {
    const requiredCategories = ['schufa', 'income', 'identity', 'rent_proof', 'recommendation']
    const categorySet = new Set(profile.documents.map((item) => item.category))
    const readyCategories = requiredCategories.filter((category) => categorySet.has(category))

    return {
      total: profile.documents.length,
      readyCount: readyCategories.length,
      requiredCount: requiredCategories.length,
      requiredCategories,
      missingCategories: requiredCategories.filter((category) => !categorySet.has(category)),
      isReady: readyCategories.length >= 3,
    }
  }, [profile.documents])

  const completionPercent = useMemo(() => {
    // Only fields the person actually has to fill in. Language, household size, pets and
    // shared-flat have defaults, so counting them made an empty profile read as 22%.
    const fields = [
      profile.firstName,
      profile.lastName,
      profile.phone,
      profile.currentCity,
      profile.currentAddress,
      profile.moveInDate,
      profile.maxBudget,
      profile.aboutMe,
      profile.occupation,
      profile.employmentStatus,
      profile.monthlyNetIncome,
      profile.nationality,
      profile.preferredDistricts,
      profile.coverLetterTemplate,
    ]
    const filled = fields.filter((value) => String(value || '').trim() !== '').length
    const documentsWeight = Math.min(documentStats.readyCount, 4)
    return Math.round(((filled + documentsWeight) / (fields.length + 4)) * 100)
  }, [documentStats.readyCount, profile])

  async function save() {
    if (!user) return false

    setSaving(true)
    setError('')
    setNotice('')

    try {
      await saveProfileRow(user.id, profile)
      setNotice('Bewerbermappe profile saved.')
      setSaving(false)
      return true
    } catch (err) {
      setError(err?.message || 'Could not save profile.')
      setSaving(false)
      return false
    }
  }

  return {
    profile,
    setProfile,
    loading: loading || authLoading,
    saving,
    error,
    notice,
    completionPercent,
    documentStats,
    isAuthenticated,
    user,
    save,
  }
}
