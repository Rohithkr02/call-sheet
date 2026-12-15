'use client'

import { useState } from 'react'
import Field from './Field'
import { parseTime, normalizeTime } from '@/lib/sort'

export function validateShootDay(day) {
  const errors = {}
  if (!day.date) errors.date = 'Pick the shoot date.'
  if (!day.location.trim()) errors.location = 'Where is the unit shooting?'
  if (!day.generalCall.trim()) errors.generalCall = 'Add the general call time.'
  else if (parseTime(day.generalCall) == null) errors.generalCall = 'Use a time like 6:30 AM or 14:00.'
  return errors
}

export default function ShootDayForm({ shootDay, onChange }) {
  // Errors show only after a field has been visited, so a fresh form isn't
  // covered in red before anyone has typed.
  const [touched, setTouched] = useState({})
  const errors = validateShootDay(shootDay)
  const visibleError = (field) => (touched[field] ? errors[field] : undefined)

  const update = (field, value) => onChange({ ...shootDay, [field]: value })
  const touch = (field) => setTouched((t) => ({ ...t, [field]: true }))

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field
        id="title"
        label="Production title"
        className="sm:col-span-2"
        placeholder="e.g. Kaayal Kaattu: Day 14"
        value={shootDay.title}
        onChange={(e) => update('title', e.target.value)}
      />
      <Field
        id="date"
        label="Shoot date"
        type="date"
        required
        value={shootDay.date}
        error={visibleError('date')}
        onChange={(e) => update('date', e.target.value)}
        onBlur={() => touch('date')}
      />
      <Field
        id="generalCall"
        label="General call"
        required
        placeholder="6:30 AM"
        autoComplete="off"
        value={shootDay.generalCall}
        error={visibleError('generalCall')}
        onChange={(e) => update('generalCall', e.target.value)}
        onBlur={() => {
          touch('generalCall')
          update('generalCall', normalizeTime(shootDay.generalCall.trim()))
        }}
      />
      <Field
        id="location"
        label="Location"
        className="sm:col-span-2"
        required
        placeholder="e.g. Fort Kochi Beach, Kochi"
        value={shootDay.location}
        error={visibleError('location')}
        onChange={(e) => update('location', e.target.value)}
        onBlur={() => touch('location')}
      />
      <Field
        id="notes"
        label="Notes for the unit (optional)"
        as="textarea"
        rows={3}
        className="sm:col-span-2"
        placeholder="Parking, weather backup, what to bring…"
        value={shootDay.notes}
        onChange={(e) => update('notes', e.target.value)}
      />
    </div>
  )
}
