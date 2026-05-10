import { computeBadges, CATEGORIES, DIFFICULTY } from '../lib/badges'
import StarRating from '../components/StarRating'

export default function Stats({ progress, projects }) {
  const completedIds = new Set(progress.filter(p => p.completed).map(p => p.project_id))
  const completed = completedIds.size
  const total = projects.length
  const photos = progress.filter(p => p.photo_url).length
  const reviews = progress.filter(p => p.review?.trim()).length
  const wishlist = progress.filter(p => p.wishlist).length
  const ratings = progress.filter(p => p.rating)
  const avgRating = ratings.length
    ? (ratings.reduce((s, p) => s + p.rating, 0) / ratings.length).toFixed(1)
    : null

  const stats = { completed, photos, reviews }
  const badges = computeBadges(stats)

  // By category
  const byCategory = CATEGORIES.map(cat => {
    const catProjects = projects.filter(p => p.category === cat.id)
    const catDone = catProjects.filter(p => completedIds.has(p.id)).length
    const pct = catProjects.length > 0 ? Math.round((catDone / catProjects.length) * 100) : 0
    return { ...cat, total: catProjects.length, done: catDone, pct }
  }).filter(c => c.total > 0)

  // By difficulty
  const byDiff = [1, 2, 3, 4].map(d => {
    const dProjects = projects.filter(p => p.difficulty === d)
    const dDone = dProjects.filter(p => completedIds.has(p.id)).length
    return { d, ...DIFFICULTY[d], total: dProjects.length, done: dDone }
  }).filter(c => c.total > 0)

  // Rating distribution
  const ratingDist = [5, 4, 3, 2, 1].map(r => ({
    r,
    count: ratings.filter(p => p.rating === r).length,
  }))
  const maxRating = Math.max(...ratingDist.map(r => r.count), 1)

  return (
    <div className="px-4 py-5 space-y-6">
      <h2 className="text-lg font-black text-gray-900">Tus estadísticas</h2>

      {/* Main numbers */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Completados', value: completed, icon: '✓', sub: `de ${total}` },
          { label: 'Progreso', value: `${total > 0 ? Math.round((completed / total) * 100) : 0}%`, icon: '📈', sub: 'del total' },
          { label: 'Fotos subidas', value: photos, icon: '📸', sub: 'proyectos' },
          { label: 'Reseñas', value: reviews, icon: '✍️', sub: 'escritas' },
          { label: 'Lista de deseos', value: wishlist, icon: '❤️', sub: 'proyectos' },
          { label: 'Calificación prom.', value: avgRating || '—', icon: '⭐', sub: avgRating ? 'de 5' : 'sin datos' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-4 border border-brand-100">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-2xl font-black text-brand-700">{s.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
              </div>
              <span className="text-2xl">{s.icon}</span>
            </div>
            <p className="text-xs font-semibold text-gray-600 mt-2">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Rating distribution */}
      {ratings.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-brand-100">
          <h3 className="font-bold text-gray-800 mb-3">Distribución de calificaciones</h3>
          <div className="space-y-2">
            {ratingDist.map(({ r, count }) => (
              <div key={r} className="flex items-center gap-2">
                <span className="text-xs w-6 text-right text-gray-500">{r}★</span>
                <div className="flex-1 h-4 bg-brand-50 rounded-full overflow-hidden">
                  <div
                    className="h-4 bg-brand-500 rounded-full transition-all"
                    style={{ width: `${(count / maxRating) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-gray-400 w-4 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* By category */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3">Por categoría</h3>
        <div className="space-y-2">
          {byCategory.map(cat => (
            <div key={cat.id} className="bg-white rounded-2xl p-3 border border-brand-100">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold text-gray-700">{cat.icon} {cat.label}</span>
                <span className="text-xs text-gray-500">{cat.done}/{cat.total} · {cat.pct}%</span>
              </div>
              <div className="h-2 bg-brand-100 rounded-full">
                <div className="h-2 bg-brand-600 rounded-full progress-bar" style={{ width: `${cat.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* By difficulty */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3">Por dificultad</h3>
        <div className="space-y-2">
          {byDiff.map(d => {
            const pct = d.total > 0 ? Math.round((d.done / d.total) * 100) : 0
            return (
              <div key={d.d} className="bg-white rounded-2xl p-3 border border-brand-100 flex items-center gap-3">
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${d.color} flex-shrink-0`}>
                  {d.label}
                </span>
                <div className="flex-1 h-2 bg-brand-100 rounded-full">
                  <div className="h-2 bg-brand-600 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-gray-500">{d.done}/{d.total}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Badges */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3">Insignias</h3>
        <div className="grid grid-cols-3 gap-3">
          {badges.map(b => (
            <div
              key={b.id}
              className={`rounded-2xl p-3 text-center border transition-all ${
                b.earned
                  ? 'bg-white border-brand-200 shadow-sm'
                  : 'bg-gray-50 border-gray-200 opacity-50'
              }`}
            >
              <div className={`text-3xl mb-1 ${!b.earned ? 'grayscale' : ''}`}>{b.icon}</div>
              <p className="text-[11px] font-semibold text-gray-700 leading-tight">{b.name}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{b.desc}</p>
              {b.earned && <p className="text-[10px] text-brand-600 font-bold mt-1">¡Ganada!</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
