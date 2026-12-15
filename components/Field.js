// A labelled input with its error message underneath. Every input in the
// app goes through here, so every input has a label and announces errors.
export default function Field({ id, label, error, as: Tag = 'input', className = '', ...inputProps }) {
  const errorId = `${id}-error`
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </label>
      <Tag
        id={id}
        className="input"
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
