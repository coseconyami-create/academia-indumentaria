export default function StarRating({ rating, onRate, size = 'md', readonly = false }) {
  const sz = size === 'sm' ? 'text-lg' : 'text-2xl'
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          className={`star ${sz} ${readonly ? 'cursor-default' : ''}`}
          onClick={() => !readonly && onRate?.(n)}
          disabled={readonly}
          aria-label={`${n} estrellas`}
        >
          {n <= (rating || 0) ? '⭐' : '☆'}
        </button>
      ))}
    </div>
  )
}
