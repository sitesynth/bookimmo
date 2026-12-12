import React, { useEffect, useMemo, useState } from 'react'
import {
  PHONE_COUNTRIES,
  applyPhoneMask,
  buildPhoneDisplayValue,
  splitPhoneValue,
} from '../../shared/phone.js'
import Select, { flag } from './profile/Select.jsx'

const WRAPPER_STYLE = {
  display: 'grid',
  gridTemplateColumns: '116px minmax(0, 1fr)',
  gap: '10px',
  width: '100%',
}

export default function PhoneField({
  value,
  onChange,
  countryCodeHint = 'DE',
  required = false,
  disabled = false,
  placeholder = 'Phone number',
  search = 'Search country',
  style = {},
}) {
  const [selectedCode, setSelectedCode] = useState(countryCodeHint || 'DE')
  const [localNumber, setLocalNumber] = useState('')

  useEffect(() => {
    const parsed = splitPhoneValue(value, selectedCode || countryCodeHint || 'DE')
    setSelectedCode(parsed.countryCode)
    setLocalNumber(parsed.localNumber)
  }, [countryCodeHint, value])

  useEffect(() => {
    if (String(value || '').trim()) return
    if (countryCodeHint && countryCodeHint !== selectedCode) {
      setSelectedCode(countryCodeHint)
    }
  }, [countryCodeHint, selectedCode, value])

  const options = useMemo(() => PHONE_COUNTRIES.map((item) => ({ value: item.code, label: `${flag(item.code)}  ${item.label}`, hint: item.dialCode })), [])
  const current = PHONE_COUNTRIES.find((item) => item.code === selectedCode)

  function emit(nextCode, nextLocalNumber) {
    onChange(buildPhoneDisplayValue(nextCode, nextLocalNumber))
  }

  return (
    <div style={WRAPPER_STYLE}>
      <Select
        label="Country code"
        value={selectedCode}
        shown={current ? `${flag(current.code)}  ${current.dialCode}` : selectedCode}
        search={search}
        options={options}
        onChange={(nextCode) => {
          setSelectedCode(nextCode)
          emit(nextCode, localNumber)
        }}
        style={style}
      />
      <input
        type="tel"
        value={localNumber}
        onChange={(event) => {
          const nextLocalNumber = applyPhoneMask(selectedCode, event.target.value)
          setLocalNumber(nextLocalNumber)
          emit(selectedCode, nextLocalNumber)
        }}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        autoComplete="tel-national"
        style={style}
      />
    </div>
  )
}
