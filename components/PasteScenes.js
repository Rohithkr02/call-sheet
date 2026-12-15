'use client'

import { useState } from 'react'
import { parseScenes } from '@/lib/parseScenes'

const EXAMPLE = `Sc 12 - Hari meets Meera at the ferry - 8:30am
14, Fishing nets at sunrise, 06:15
Scene 15A: Tea shop argument | 10 AM`

// Paste a whole scene list (from WhatsApp, a script breakdown, Excel),
// check the preview, then add. Nothing is added until you confirm.
export default function PasteScenes({ onAdd }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [preview, setPreview] = useState(null) // { scenes, unparsed } once previewed

  function close() {
    setOpen(false)
    setText('')
    setPreview(null)
  }

  function confirmAdd() {
    onAdd(preview.scenes)
    close()
  }

  if (!open) {
    return (
      <button type="button" className="btn btn-ghost w-full border-dashed" onClick={() => setOpen(true)}>
        Paste scene list
      </button>
    )
  }

  return (
    <div className="fade-in space-y-3 rounded-xl border border-gold/40 bg-panel p-4">
      <label htmlFor="paste-scenes" className="block text-sm font-semibold uppercase tracking-wider text-muted">
        Paste scenes, one per line
      </label>
      <textarea
        id="paste-scenes"
        className="input font-mono text-sm"
        rows={5}
        placeholder={EXAMPLE}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setPreview(null) // the old preview no longer matches the text
        }}
      />
      <p className="text-sm text-muted">Each line needs a scene number, a description and a time, e.g. “Sc 12 - Ferry scene - 8:30am”.</p>

      {preview && (
        <div className="space-y-3" aria-live="polite">
          {preview.scenes.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-gold">
                {preview.scenes.length} scene{preview.scenes.length === 1 ? '' : 's'} ready to add
              </p>
              <ul className="space-y-1 text-sm">
                {preview.scenes.map((scene, i) => (
                  <li key={i} className="flex gap-3 rounded-lg bg-panel-2 px-3 py-2">
                    <span className="w-10 shrink-0 font-display text-lg leading-none">{scene.number}</span>
                    <span className="min-w-0 flex-1">{scene.description}</span>
                    <span className="shrink-0 text-gold">{scene.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {preview.unparsed.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold text-danger">
                Couldn&apos;t read {preview.unparsed.length} line{preview.unparsed.length === 1 ? '' : 's'}. Add these by hand:
              </p>
              <ul className="space-y-1 text-sm">
                {preview.unparsed.map((line, i) => (
                  <li key={i} className="rounded-lg border border-danger/40 px-3 py-2 font-mono">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {preview && preview.scenes.length > 0 ? (
          <button type="button" className="btn btn-primary flex-1 sm:flex-none" onClick={confirmAdd}>
            Add {preview.scenes.length} scene{preview.scenes.length === 1 ? '' : 's'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary flex-1 sm:flex-none"
            onClick={() => setPreview(parseScenes(text))}
            disabled={!text.trim()}
          >
            Preview
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={close}>
          Cancel
        </button>
      </div>
    </div>
  )
}
