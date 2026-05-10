export const BADGES = [
  { id: 'primera_costura', icon: '🧵', name: 'Primera costura',    desc: '1 proyecto completado',    check: (s) => s.completed >= 1 },
  { id: 'cinco',           icon: '⭐', name: 'Cinco proyectos',     desc: '5 proyectos completados',  check: (s) => s.completed >= 5 },
  { id: 'decimo',          icon: '🎯', name: 'Décimo proyecto',     desc: '10 proyectos completados', check: (s) => s.completed >= 10 },
  { id: 'cuarto',          icon: '🏅', name: 'Un cuarto del camino',desc: '25 proyectos completados', check: (s) => s.completed >= 25 },
  { id: 'mitad',           icon: '🥈', name: 'La mitad del camino', desc: '50 proyectos completados', check: (s) => s.completed >= 50 },
  { id: 'casi',            icon: '🥇', name: 'Casi en la cima',     desc: '75 proyectos completados', check: (s) => s.completed >= 75 },
  { id: 'academia',        icon: '👑', name: 'La academia completa',desc: '100 proyectos completados',check: (s) => s.completed >= 100 },
  { id: 'fotos',           icon: '📸', name: 'Orgullosa de mi obra',desc: '5 fotos subidas',          check: (s) => s.photos >= 5 },
  { id: 'resenas',         icon: '✍️', name: 'Voz propia',          desc: '10 reseñas escritas',      check: (s) => s.reviews >= 10 },
]

export const MILESTONES = [1, 5, 10, 25, 50, 75, 100]

export const CATEGORIES = [
  { id: 'Blusas',      icon: '👚', label: 'Blusas' },
  { id: 'Remeras',     icon: '👕', label: 'Remeras' },
  { id: 'Pantalones',  icon: '👖', label: 'Pantalones' },
  { id: 'Vestidos',    icon: '👗', label: 'Vestidos' },
  { id: 'Faldas',      icon: '🪭', label: 'Faldas' },
  { id: 'Abrigos',     icon: '🧥', label: 'Abrigos' },
  { id: 'Deportivo',   icon: '🏃', label: 'Deportivo' },
  { id: 'Accesorios',  icon: '👜', label: 'Accesorios' },
]

export const DIFFICULTY = {
  1: { label: 'Principiante', color: 'text-green-700 bg-green-100' },
  2: { label: 'Intermedio',   color: 'text-yellow-700 bg-yellow-100' },
  3: { label: 'Avanzado',     color: 'text-orange-700 bg-orange-100' },
  4: { label: 'Experta',      color: 'text-red-700 bg-red-100' },
}

export function computeStats(progress) {
  const completed = progress.filter(p => p.completed).length
  const photos    = progress.filter(p => p.photo_url).length
  const reviews   = progress.filter(p => p.review?.trim()).length
  const wishlist  = progress.filter(p => p.wishlist).length
  const ratings   = progress.filter(p => p.rating)
  const avgRating = ratings.length ? (ratings.reduce((s, p) => s + p.rating, 0) / ratings.length).toFixed(1) : null
  return { completed, photos, reviews, wishlist, avgRating }
}

export function computeBadges(stats) {
  return BADGES.map(b => ({ ...b, earned: b.check(stats) }))
}

export async function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const MAX = 400
        let { width, height } = img
        if (width > height && width > MAX) { height = (height * MAX) / width; width = MAX }
        else if (height > MAX) { width = (width * MAX) / height; height = MAX }
        canvas.width = width
        canvas.height = height
        canvas.getContext('2d').drawImage(img, 0, 0, width, height)
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.4)
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}
