import { useState, useRef } from 'react'
import StarRating from './StarRating'
import { DIFFICULTY, CATEGORIES, compressImage } from '../lib/badges'

export default function ProjectDetail({ project, progress, onClose, onComplete, onRate, onReview, onPhoto, onWishlist }) {
  const [reviewText, setReviewText] = useState(progress?.review || '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef()

  if (!project) return null

  const cat = CATEGORIES.find(c => c.id === project.category)
  const diff = DIFFICULTY[project.difficulty]
  const done = progress?.completed

  const handleReviewSave = async () => {
    setSaving(true)
    await onReview(project.id, reviewText)
    setSaving(false)
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const compressed = await compressImage(file)
    await onPhoto(project.id, compressed)
    setUploading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50" />
      <div
        className="relative w-full max-w-[680px] bg-white rounded-t-3xl animate-slide-up max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Header image */}
        <div className="relative h-56 bg-brand-100 mx-4 rounded-2xl overflow-hidden">
          {progress?.photo_url ? (
            <img src={progress.photo_url} alt="Mi proyecto" className="w-full h-full object-cover" />
          ) : project.reference_image ? (
            <img src={project.reference_image} alt={project.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              {cat?.icon || '🧵'}
            </div>
          )}
          {done && !progress?.photo_url && (
            <div className="absolute inset-0 bg-brand-700/40 flex items-center justify-center">
              <span className="text-white text-5xl">✓</span>
            </div>
          )}
        </div>

        <div className="px-4 pb-8 pt-4">
          {/* Title & meta */}
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-xl font-bold text-gray-900 flex-1">{project.name}</h2>
            <button
              onClick={() => onWishlist(project.id, !progress?.wishlist)}
              className="text-2xl mt-0.5"
              aria-label={progress?.wishlist ? 'Quitar de deseos' : 'Agregar a deseos'}
            >
              {progress?.wishlist ? '❤️' : '🤍'}
            </button>
          </div>

          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-sm text-gray-500">{cat?.icon} {project.category}</span>
            {diff && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${diff.color}`}>
                {diff.label}
              </span>
            )}
          </div>

          {project.description && (
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">{project.description}</p>
          )}

          {/* Complete button */}
          <div className="mt-5">
            {!done ? (
              <button
                onClick={() => onComplete(project.id)}
                className="w-full py-3.5 bg-brand-700 text-white font-bold rounded-2xl active:scale-95 transition-transform text-base"
              >
                ✓ Marcar como completado
              </button>
            ) : (
              <div className="w-full py-3 bg-brand-50 border border-brand-200 text-brand-700 font-semibold rounded-2xl text-center text-sm">
                ✓ Completado {progress.completed_at ? `el ${new Date(progress.completed_at).toLocaleDateString('es-AR')}` : ''}
              </div>
            )}
          </div>

          {/* Rating — only if completed */}
          {done && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-gray-700 mb-2">Tu calificación</p>
              <StarRating rating={progress?.rating} onRate={(r) => onRate(project.id, r)} />
            </div>
          )}

          {/* Photo upload — only if completed */}
          {done && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-gray-700 mb-2">Foto de tu proyecto</p>
              {progress?.photo_url ? (
                <div className="relative rounded-xl overflow-hidden h-40">
                  <img src={progress.photo_url} alt="Mi proyecto" className="w-full h-full object-cover" />
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="absolute bottom-2 right-2 bg-white/90 text-brand-700 text-xs font-semibold px-3 py-1.5 rounded-lg shadow"
                  >
                    Cambiar foto
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="w-full py-3 border-2 border-dashed border-brand-300 rounded-xl text-brand-600 text-sm font-medium hover:bg-brand-50 transition-colors"
                >
                  {uploading ? '⏳ Subiendo...' : '📸 Subir foto del resultado'}
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </div>
          )}

          {/* Review — only if completed */}
          {done && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-gray-700 mb-2">Tu reseña</p>
              <textarea
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
                placeholder="¿Qué aprendiste? ¿Qué fue lo más difícil?"
                rows={3}
                className="w-full border border-brand-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
              <button
                onClick={handleReviewSave}
                disabled={saving || reviewText === (progress?.review || '')}
                className="mt-2 px-4 py-2 bg-brand-700 text-white text-sm font-semibold rounded-xl disabled:opacity-40 transition-opacity"
              >
                {saving ? 'Guardando...' : 'Guardar reseña'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
