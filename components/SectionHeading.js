// English heading with a small Malayalam sub-label underneath.
export default function SectionHeading({ title, malayalam, children }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-3xl leading-none tracking-wide text-paper">{title}</h2>
        <p lang="ml" className="mt-1 font-ml text-sm text-gold">
          {malayalam}
        </p>
      </div>
      {children}
    </div>
  )
}
