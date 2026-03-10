import { useMemo, useState } from 'react'

export function Carousel({ images }: { images: Array<string> }) {
  const safe = useMemo(() => images.filter(Boolean), [images])
  const [idx, setIdx] = useState(0)

  if (safe.length === 0) return null

  const prev = () => setIdx((v) => (v - 1 + safe.length) % safe.length)
  const next = () => setIdx((v) => (v + 1) % safe.length)

  return (
    <div className="carousel">
      <div className="carouselMain">
        <img className="carouselImg" src={safe[idx]} alt={`Product image ${idx + 1}`} />
        {safe.length > 1 ? (
          <>
            <button className="carouselBtn left" onClick={prev} aria-label="Previous image">
              ‹
            </button>
            <button className="carouselBtn right" onClick={next} aria-label="Next image">
              ›
            </button>
          </>
        ) : null}
      </div>

      {safe.length > 1 ? (
        <div className="carouselDots" aria-label="Image selector">
          {safe.map((_, i) => (
            <button
              key={i}
              className={i === idx ? 'dot dotActive' : 'dot'}
              onClick={() => setIdx(i)}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
