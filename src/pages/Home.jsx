import { computeBadges, CATEGORIES } from '../lib/badges'

export default function Home({ profile, progress, projects, onNavigate }) {
  const completedIds = new Set(progress.filter(p => p.completed).map(p => p.project_id))
  const completed = completedIds.size
  const total = projects.length
  const photos = progress.filter(p => p.photo_url).length
  const reviews = progress.filter(p => p.review?.trim()).length
  const stats = { completed, photos, reviews }
  const badges = computeBadges(stats)
  const earned = badges.filter(b => b.earned)

  // Progress by category
  const byCategory = CATEGORIES.map(cat => {
    const catProjects = projects.filter(p => p.category === cat.id)
    const catDone = catProjects.filter(p => completedIds.has(p.id)).length
    return { ...cat, total: catProjects.length, done: catDone }
  }).filter(c => c.total > 0)

  // Recent completions
  const recent = progress
    .filter(p => p.completed && p.completed_at)
    .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
    .slice(0, 3)
    .map(p => ({ ...p, project: projects.find(proj => proj.id === p.project_id) }))
    .filter(p => p.project)

  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="px-4 py-5 space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-lg font-black text-gray-900">
          Hola, {profile?.username?.split(' ')[0] || 'costurera'} 👋
        </h2>
        <p className="text-gray-500 text-sm">Seguí avanzando en tu camino de costura</p>
      </div>

      {/* Main progress card */}
      <div className="bg-brand-700 rounded-3xl p-5 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-brand-200 text-sm">Progreso total</p>
            <p className="text-4xl font-black">{pct}%</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black">{completed}</p>
            <p className="text-brand-200 text-sm">de {total} proyectos</p>
          </div>
        </div>
        <div className="h-3 bg-brand-800 rounded-full">
          <div className="h-3 bg-white rounded-full progress-bar" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-brand-200 text-xs mt-2">
          <span>0</span>
          <span>{total}</span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Completados', value: completed, icon: '✓' },
          { label: 'Fotos', value: photos, icon: '📸' },
          { label: 'Reseñas', value: reviews, icon: '✍️' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-3 text-center border border-brand-100">
            <div className="text-xl mb-1">{s.icon}</div>
            <div className="text-xl font-black text-brand-700">{s.value}</div>
            <div className="text-[11px] text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      {earned.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-800">Tus insignias</h3>
            <button onClick={() => onNavigate('stats')} className="text-brand-700 text-xs font-semibold">
              Ver todas →
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {earned.map(b => (
              <div key={b.id} className="flex-shrink-0 bg-white border border-brand-100 rounded-2xl p-3 text-center w-20">
                <div className="text-3xl">{b.icon}</div>
                <div className="text-[10px] text-gray-600 mt-1 leading-tight">{b.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category progress */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3">Por categoría</h3>
        <div className="space-y-2">
          {byCategory.map(cat => {
            const pct = cat.total > 0 ? Math.round((cat.done / cat.total) * 100) : 0
            return (
              <div key={cat.id} className="bg-white rounded-2xl p-3 border border-brand-100">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-700">{cat.icon} {cat.label}</span>
                  <span className="text-xs text-gray-500">{cat.done}/{cat.total}</span>
                </div>
                <div className="h-2 bg-brand-100 rounded-full">
                  <div className="h-2 bg-brand-600 rounded-full progress-bar" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent completions */}
      {recent.length > 0 && (
        <div>
          <h3 className="font-bold text-gray-800 mb-3">Últimas completadas</h3>
          <div className="space-y-2">
            {recent.map(p => (
              <div key={p.project_id} className="bg-white rounded-2xl p-3 border border-brand-100 flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                  {p.project.reference_image
                    ? <img src={p.project.reference_image} className="w-full h-full object-cover" alt="" />
                    : <span className="text-xl">✓</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{p.project.name}</p>
                  <p className="text-xs text-gray-400">{new Date(p.completed_at).toLocaleDateString('es-AR')}</p>
                </div>
                {p.rating && <span className="text-sm">{'⭐'.repeat(p.rating)}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {completed === 0 && (
        <div className="bg-white rounded-3xl p-6 text-center border border-brand-100">
          <div className="text-5xl mb-3">🧵</div>
          <p className="font-bold text-gray-700">¡Empezá tu camino!</p>
          <p className="text-sm text-gray-500 mt-1 mb-4">Marcá tu primer proyecto como completado</p>
          <button
            onClick={() => onNavigate('projects')}
            className="px-6 py-3 bg-brand-700 text-white font-bold rounded-2xl text-sm"
          >
            Ver proyectos
          </button>
        </div>
      )}
    </div>
  )
}
