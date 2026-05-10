import { useState } from 'react'
import ProjectCard from '../components/ProjectCard'
import ProjectDetail from '../components/ProjectDetail'
import { CATEGORIES } from '../lib/badges'

export default function Projects({ projects, progress, onComplete, onRate, onReview, onPhoto, onWishlist }) {
  const [selectedProject, setSelectedProject] = useState(null)
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('todos') // 'todos' | 'completados' | 'pendientes' | 'deseados'

  const progressMap = Object.fromEntries(progress.map(p => [p.project_id, p]))

  const filtered = projects.filter(p => {
    const prog = progressMap[p.id]
    const matchesCat = activeCategory === 'Todos' || p.category === activeCategory
    const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase())
    const matchesFilter =
      filter === 'todos' ||
      (filter === 'completados' && prog?.completed) ||
      (filter === 'pendientes' && !prog?.completed) ||
      (filter === 'deseados' && prog?.wishlist)
    return matchesCat && matchesSearch && matchesFilter
  })

  const categories = ['Todos', ...CATEGORIES.map(c => c.id)]

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="px-4 pt-4 pb-2">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar proyecto..."
          className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 px-4 pb-2 overflow-x-auto">
        {categories.map(cat => {
          const catData = CATEGORIES.find(c => c.id === cat)
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? 'bg-brand-700 text-white'
                  : 'bg-white text-gray-600 border border-brand-200'
              }`}
            >
              {catData ? `${catData.icon} ${cat}` : cat}
            </button>
          )
        })}
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
        {[
          { id: 'todos', label: 'Todos' },
          { id: 'pendientes', label: '⏳ Pendientes' },
          { id: 'completados', label: '✓ Completados' },
          { id: 'deseados', label: '❤️ Deseados' },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              filter === f.id
                ? 'bg-brand-100 text-brand-700 border border-brand-300'
                : 'bg-white text-gray-500 border border-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Count */}
      <div className="px-4 pb-2">
        <p className="text-xs text-gray-400">
          {filtered.length} proyecto{filtered.length !== 1 ? 's' : ''}
          {' · '}
          {filtered.filter(p => progressMap[p.id]?.completed).length} completados
        </p>
      </div>

      {/* Grid */}
      <div className="px-4 pb-4">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-4xl mb-2">🔍</div>
            <p className="text-sm">No hay proyectos que coincidan</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                progress={progressMap[project.id]}
                onClick={setSelectedProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selectedProject && (
        <ProjectDetail
          project={selectedProject}
          progress={progressMap[selectedProject.id]}
          onClose={() => setSelectedProject(null)}
          onComplete={async (id) => { await onComplete(id) }}
          onRate={onRate}
          onReview={onReview}
          onPhoto={onPhoto}
          onWishlist={onWishlist}
        />
      )}
    </div>
  )
}
