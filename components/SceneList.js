'use client'

import { useState } from 'react'
import Field from './Field'
import Icon from './Icon'
import PasteScenes from './PasteScenes'
import { ReelDoodle } from './Doodles'
import { parseTime, normalizeTime, sortByTime } from '@/lib/sort'
import { newId } from '@/lib/storage'

const EMPTY_SCENE = { number: '', description: '', time: '' }

function validateScene(scene) {
  const errors = {}
  if (!scene.number.trim()) errors.number = 'Scene number is required.'
  if (!scene.description.trim()) errors.description = 'Add a short description.'
  if (!scene.time.trim()) errors.time = 'Time is required.'
  else if (parseTime(scene.time) == null) errors.time = 'Use a time like 8:30 AM or 14:00.'
  return errors
}

// One form for both "add" and "edit", so the validation rules live in one place.
function SceneForm({ initial, submitLabel, onSave, onCancel, idPrefix }) {
  const [draft, setDraft] = useState(initial)
  // Errors appear after the first save attempt, then update as you type.
  const [showErrors, setShowErrors] = useState(false)
  const errors = validateScene(draft)

  function handleSubmit(e) {
    e.preventDefault()
    setShowErrors(true)
    if (Object.keys(errors).length > 0) return
    onSave({
      number: draft.number.trim().toUpperCase(),
      description: draft.description.trim(),
      time: normalizeTime(draft.time.trim()),
    })
  }

  const field = (name) => ({
    id: `${idPrefix}-${name}`,
    value: draft[name],
    error: showErrors ? errors[name] : undefined,
    onChange: (e) => setDraft({ ...draft, [name]: e.target.value }),
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-3 sm:grid-cols-[110px_1fr_140px]">
      <Field label="Scene no." placeholder="12A" autoComplete="off" {...field('number')} />
      <Field label="Description" placeholder="Hari meets Meera at the jetty" {...field('description')} />
      <Field label="Time" placeholder="8:30 AM" autoComplete="off" {...field('time')} />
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

export default function SceneList({ scenes, onChange }) {
  const [editingId, setEditingId] = useState(null)
  // Changing the key resets the add form after a successful add.
  const [addFormKey, setAddFormKey] = useState(0)

  function addScene(scene) {
    onChange([...scenes, { id: newId(), ...scene }])
    setAddFormKey((k) => k + 1)
  }
  function addPastedScenes(pasted) {
    onChange([...scenes, ...pasted.map((scene) => ({ id: newId(), ...scene }))])
  }
  function updateScene(id, changes) {
    onChange(scenes.map((s) => (s.id === id ? { ...s, ...changes } : s)))
    setEditingId(null)
  }
  function deleteScene(id) {
    onChange(scenes.filter((s) => s.id !== id))
  }

  return (
    <div className="space-y-4">
      {scenes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-scene/40 p-6 text-center">
          <ReelDoodle />
          <p className="text-muted">No scenes yet. Add the first one below, or paste your whole scene list.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {sortByTime(scenes, 'time').map((scene) => (
            <li key={scene.id} className="fade-in rounded-2xl border border-scene/25 bg-panel p-3">
              {editingId === scene.id ? (
                <SceneForm
                  idPrefix={`edit-${scene.id}`}
                  initial={scene}
                  submitLabel="Save scene"
                  onSave={(changes) => updateScene(scene.id, changes)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-center gap-3">
                  <span className="flex h-12 min-w-12 items-center justify-center rounded-lg border-2 border-scene bg-scene/10 px-2 font-display text-2xl leading-none">
                    {scene.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug break-words">{scene.description}</p>
                    <p className="text-sm font-semibold text-scene">{scene.time}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost h-11 min-h-11 w-11 shrink-0 p-0"
                    onClick={() => setEditingId(scene.id)}
                    aria-label={`Edit scene ${scene.number}`}
                  >
                    <Icon name="edit" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger h-11 min-h-11 w-11 shrink-0 p-0"
                    onClick={() => deleteScene(scene.id)}
                    aria-label={`Delete scene ${scene.number}`}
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
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">Add a scene</h3>
        <SceneForm key={addFormKey} idPrefix="new-scene" initial={EMPTY_SCENE} submitLabel="Add scene" onSave={addScene} />
      </div>

      <PasteScenes onAdd={addPastedScenes} />
    </div>
  )
}
