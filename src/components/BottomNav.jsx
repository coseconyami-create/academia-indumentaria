const NAV = [
  { id: 'home',     icon: '🏠', label: 'Inicio' },
  { id: 'projects', icon: '🧵', label: 'Proyectos' },
  { id: 'stats',    icon: '📊', label: 'Estadísticas' },
  { id: 'wishlist', icon: '❤️', label: 'Deseos' },
]

export default function BottomNav({ page, setPage, isAdmin, wishlistCount }) {
  const items = isAdmin ? [...NAV, { id: 'admin', icon: '⚙️', label: 'Admin' }] : NAV

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[680px] z-40 bg-white border-t border-brand-200 shadow-lg">
      <div className="flex">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors relative ${
              page === item.id
                ? 'text-brand-700'
                : 'text-gray-400 hover:text-brand-500'
            }`}
          >
            <span className="text-xl leading-none">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
            {item.id === 'wishlist' && wishlistCount > 0 && (
              <span className="absolute top-1 right-[calc(50%-14px)] bg-brand-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlistCount}
              </span>
            )}
            {page === item.id && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-brand-700 rounded-full" />
            )}
          </button>
        ))}
      </div>
    </nav>
  )
}
