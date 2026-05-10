import { useState } from 'react'
import ProjectCard from '../components/ProjectCard'
import ProjectDetail from '../components/ProjectDetail'
import { CATEGORIES } from '../lib/badges'

export default function Wishlist({ projects, progress, onComplete, onRate, onReview, onPhoto, onWishlist }) {
  const [selectedProject, setSelectedProject] = useState(null)

  const progressMap = Object.fromEntries(progress.map(p => [p.project_id, p]))
  const wishlistProjects = projects.filter(p => progressMap[p.id]?.wishlist)

  // Group by category
  const grouped = CATEGORIES
    .map(cat => ({
      ...cat,
      items: wishlistProjects.filter(p => p.category === cat.id),
    }))
    .filter(g => g.items.length > 0)

  return (
    <div className="px-4 py-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-black text-gray-900">Lista de deseos ❤️</h2>
        <span className="text-sm text-gray-500">{wishlistProjects.length} proyecto{wishlistProjects.length !== 1 ? 's' : ''}</span>
      </div>

      {wishlistProjects.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🤍</div>
          <p className="font-bold text-gray-700 text-lg">Tu lista está vacía</p>
          <p className="text-sm text-gray-500 mt-2 max-w-xs mx-auto">
            Tocá el corazón en cualquier proyecto para guardarlo acá
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(cat => (
            <div key={cat.id}>
              <h3 className="text-sm font-bold text-gray-600 mb-3">{cat.icon} {cat.label}</h3>
              <div className="grid grid-cols-2 gap-3">
                {cat.items.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    progress={progressMap[project.id]}
                    onClick={setSelectedProject}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProject && (
        <ProjectDetail
          project={selectedProject}
          progress={progressMap[selectedProject.id]}
          onClose={() => setSelectedProject(null)}
          onComplete={onComplete}
          onRate={onRate}
          onReview={onReview}
          onPhoto={onPhoto}
          onWishlist={onWishlist}
        />
      )}
    </div>
  )
}
