'use client'

import { useState } from 'react'
import Field from './Field'
import Icon from './Icon'
import { MegaphoneDoodle } from './Doodles'
import { initials } from '@/lib/format'
import { parseTime, normalizeTime, sortByTime } from '@/lib/sort'
import { newId } from '@/lib/storage'

const EMPTY_CAST = { name: '', character: '', callTime: '' }

function validateCast(person) {
  const errors = {}
  if (!person.name.trim()) errors.name = "Actor's name is required."
  if (!person.character.trim()) errors.character = 'Which character are they playing?'
  if (!person.callTime.trim()) errors.callTime = 'Call time is required.'
  else if (parseTime(person.callTime) == null) errors.callTime = 'Use a time like 7:00 AM or 14:00.'
  return errors
}

// Same pattern as SceneForm: one form for add and edit.
function CastForm({ initial, submitLabel, onSave, onCancel, idPrefix }) {
  const [draft, setDraft] = useState(initial)
  const [showErrors, setShowErrors] = useState(false)
  const errors = validateCast(draft)

  function handleSubmit(e) {
    e.preventDefault()
    setShowErrors(true)
    if (Object.keys(errors).length > 0) return
    onSave({
      name: draft.name.trim(),
      character: draft.character.trim(),
      callTime: normalizeTime(draft.callTime.trim()),
    })
  }

  const field = (name) => ({
    id: `${idPrefix}-${name}`,
    value: draft[name],
    error: showErrors ? errors[name] : undefined,
    onChange: (e) => setDraft({ ...draft, [name]: e.target.value }),
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-3 sm:grid-cols-[1fr_1fr_140px]">
      <Field label="Actor name" placeholder="Devika Menon" autoComplete="off" {...field('name')} />
      <Field label="Character" placeholder="Meera" autoComplete="off" {...field('character')} />
      <Field label="Call time" placeholder="7:00 AM" autoComplete="off" {...field('callTime')} />
      <div className="flex gap-2 sm:col-span-3">
        <button type="submit" className="btn btn-primary flex-1 sm:flex-none">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default function CastList({ cast, onChange }) {
  const [editingId, setEditingId] = useState(null)
  const [addFormKey, setAddFormKey] = useState(0)

  function addPerson(person) {
    onChange([...cast, { id: newId(), ...person }])
    setAddFormKey((k) => k + 1)
  }
  function updatePerson(id, changes) {
    onChange(cast.map((c) => (c.id === id ? { ...c, ...changes } : c)))
    setEditingId(null)
  }
  function deletePerson(id) {
    onChange(cast.filter((c) => c.id !== id))
  }

  return (
    <div className="space-y-4">
      {cast.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-cast/40 p-6 text-center">
          <MegaphoneDoodle />
          <p className="text-muted">No cast called yet. Add who&apos;s needed on set and when.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {sortByTime(cast, 'callTime').map((person) => (
            <li key={person.id} className="fade-in rounded-2xl border border-cast/25 bg-panel p-3">
              {editingId === person.id ? (
                <CastForm
                  idPrefix={`edit-${person.id}`}
                  initial={person}
                  submitLabel="Save cast"
                  onSave={(changes) => updatePerson(person.id, changes)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cast/15 text-sm font-bold text-cast" aria-hidden="true">
                    {initials(person.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug break-words">{person.name}</p>
                    <p className="text-sm text-muted break-words">as {person.character}</p>
                    <p className="text-sm font-semibold text-cast">{person.callTime}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost h-11 min-h-11 w-11 shrink-0 p-0"
                    onClick={() => setEditingId(person.id)}
                    aria-label={`Edit ${person.name}`}
                  >
                    <Icon name="edit" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger h-11 min-h-11 w-11 shrink-0 p-0"
                    onClick={() => deletePerson(person.id)}
                    aria-label={`Delete ${person.name}`}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="card p-4">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">Add cast</h3>
        <CastForm key={addFormKey} idPrefix="new-cast" initial={EMPTY_CAST} submitLabel="Add cast" onSave={addPerson} />
      </div>
    </div>
  )
}
