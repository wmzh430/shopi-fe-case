export function Stars({ value }: { value?: number | null }) {
  const v = Math.max(0, Math.min(5, Math.round(value ?? 0)))
  return (
    <div className="stars" aria-label={`Rating ${v} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < v ? 'starFilled' : 'starEmpty'}>
          ★
        </span>
      ))}
    </div>
  )
}
