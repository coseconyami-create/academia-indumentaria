export default function Header({ profile, completedCount, totalProjects }) {
  const pct = totalProjects > 0 ? Math.round((completedCount / totalProjects) * 100) : 0

  return (
    <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[680px] z-40 bg-brand-700 text-white shadow-md">
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <h1 className="text-base font-bold leading-tight">Academia de Indumentaria</h1>
          <p className="text-brand-200 text-xs">
            {profile?.username ? `Hola, ${profile.username.split(' ')[0]} 👋` : 'Cargando...'}
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black">{completedCount}</span>
          <span className="text-brand-200 text-xs">/{totalProjects} proyectos</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-brand-800 w-full">
        <div
          className="h-2 bg-brand-400 progress-bar"
          style={{ width: `${pct}%` }}
        />
      </div>
    </header>
  )
}
