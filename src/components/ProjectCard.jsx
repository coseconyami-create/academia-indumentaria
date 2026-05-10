import { DIFFICULTY, CATEGORIES } from '../lib/badges'

export default function ProjectCard({ project, progress, onClick }) {
  const done = progress?.completed
  const cat = CATEGORIES.find(c => c.id === project.category)
  const diff = DIFFICULTY[project.difficulty]

  return (
    <button
      onClick={() => onClick(project)}
      className={`relative w-full text-left rounded-2xl overflow-hidden shadow-sm border transition-all active:scale-95 ${
        done
          ? 'border-brand-300 bg-white'
          : 'border-brand-100 bg-white hover:border-brand-300'
      }`}
    >
      {/* Reference image */}
      <div className="relative aspect-square bg-brand-100">
        {project.reference_image ? (
          <img
            src={project.reference_image}
            alt={project.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            {cat?.icon || '🧵'}
          </div>
        )}
        {done && (
          <div className="absolute inset-0 bg-brand-700/60 flex items-center justify-center">
            <span className="text-white text-4xl">✓</span>
          </div>
        )}
        {progress?.rating && (
          <div className="absolute bottom-1 right-1 bg-white/90 rounded-full px-1.5 py-0.5 text-xs font-bold text-brand-700 flex items-center gap-0.5">
            ⭐ {progress.rating}
          </div>
        )}
        {progress?.wishlist && !done && (
          <div className="absolute top-1 right-1 text-lg">❤️</div>
        )}
      </div>

      {/* Info */}
      <div className="p-2.5">
        <p className="text-xs font-semibold text-gray-800 leading-tight line-clamp-2">
          {project.name}
        </p>
        <div className="flex items-center justify-between mt-1.5 gap-1">
          <span className="text-[10px] text-gray-400">{cat?.icon} {project.category}</span>
          {diff && (
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${diff.color}`}>
              {diff.label}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}
