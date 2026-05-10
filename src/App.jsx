import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import { MILESTONES } from './lib/badges'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Stats from './pages/Stats'
import Wishlist from './pages/Wishlist'
import Admin from './pages/Admin'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import CelebrationModal from './components/CelebrationModal'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = loading
  const [profile, setProfile] = useState(null)
  const [projects, setProjects] = useState([])
  const [progress, setProgress] = useState([])
  const [page, setPage] = useState('home')
  const [celebration, setCelebration] = useState(null)

  // Auth listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) { setProfile(null); setProjects([]); setProgress([]) }
    })
    return () => subscription.unsubscribe()
  }, [])

  // Load profile when session changes
  useEffect(() => {
    if (!session) return
    supabase.from('profiles').select('*').eq('id', session.user.id).single()
      .then(({ data }) => setProfile(data))
  }, [session])

  // Load projects & progress when session is ready
  useEffect(() => {
    if (!session) return
    loadProjects()
    loadProgress()
  }, [session])

  const loadProjects = async () => {
    const { data } = await supabase.from('projects').select('*').order('category').order('name')
    setProjects(data || [])
  }

  const loadProgress = async () => {
    if (!session) return
    const { data } = await supabase.from('user_progress').select('*').eq('user_id', session.user.id)
    setProgress(data || [])
  }

  const upsertProgress = async (projectId, patch) => {
    const existing = progress.find(p => p.project_id === projectId)
    const payload = {
      user_id: session.user.id,
      project_id: projectId,
      ...patch,
    }
    if (existing) {
      const { data, error } = await supabase
        .from('user_progress').update(patch).eq('id', existing.id).select().single()
      if (!error) setProgress(prev => prev.map(p => p.id === existing.id ? data : p))
      return data
    } else {
      const { data, error } = await supabase
        .from('user_progress').insert(payload).select().single()
      if (!error) setProgress(prev => [...prev, data])
      return data
    }
  }

  const handleComplete = async (projectId) => {
    const existing = progress.find(p => p.project_id === projectId)
    if (existing?.completed) return
    await upsertProgress(projectId, { completed: true, completed_at: new Date().toISOString() })
    // Check milestone — count after update
    const newCompleted = progress.filter(p => p.completed).length + 1
    if (MILESTONES.includes(newCompleted)) setCelebration(newCompleted)
  }

  const handleRate = async (projectId, rating) => {
    await upsertProgress(projectId, { rating })
  }

  const handleReview = async (projectId, review) => {
    await upsertProgress(projectId, { review })
  }

  const handlePhoto = async (projectId, blob) => {
    const ext = 'jpg'
    const path = `${session.user.id}/${projectId}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('project-photos')
      .upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
    if (uploadError) { console.error('Upload error:', uploadError); return }
    const { data: { publicUrl } } = supabase.storage.from('project-photos').getPublicUrl(path)
    await upsertProgress(projectId, { photo_url: publicUrl })
  }

  const handleWishlist = async (projectId, wishlist) => {
    await upsertProgress(projectId, { wishlist })
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setPage('home')
  }

  // Loading state
  if (session === undefined) {
    return (
      <div className="min-h-screen bg-brand-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3 animate-pulse">🧵</div>
          <p className="text-brand-700 font-semibold text-sm">Cargando...</p>
        </div>
      </div>
    )
  }

  // Not authenticated
  if (!session) return <Auth />

  const completedCount = progress.filter(p => p.completed).length
  const wishlistCount = progress.filter(p => p.wishlist).length

  const pageProps = {
    projects,
    progress,
    onComplete: handleComplete,
    onRate: handleRate,
    onReview: handleReview,
    onPhoto: handlePhoto,
    onWishlist: handleWishlist,
  }

  return (
    <div className="relative min-h-screen bg-brand-50">
      <div className="mx-auto max-w-[680px] min-h-screen relative">
        <Header
          profile={profile}
          completedCount={completedCount}
          totalProjects={projects.length}
        />

        <main className="pt-[72px] pb-20 min-h-screen">
          {page === 'home' && (
            <Home
              profile={profile}
              progress={progress}
              projects={projects}
              onNavigate={setPage}
            />
          )}
          {page === 'projects' && <Projects {...pageProps} />}
          {page === 'stats' && <Stats progress={progress} projects={projects} />}
          {page === 'wishlist' && <Wishlist {...pageProps} />}
          {page === 'admin' && profile?.is_admin && (
            <Admin projects={projects} onProjectsChange={loadProjects} />
          )}
        </main>

        <BottomNav
          page={page}
          setPage={setPage}
          isAdmin={profile?.is_admin}
          wishlistCount={wishlistCount}
        />

        {/* Sign out button */}
        {page === 'home' && (
          <button
            onClick={handleSignOut}
            className="fixed top-3 right-4 text-xs text-brand-200 z-50 max-w-[680px]"
            style={{ right: `max(16px, calc(50% - 340px + 16px))` }}
          >
            Salir
          </button>
        )}
      </div>

      {celebration && (
        <CelebrationModal
          count={celebration}
          onClose={() => setCelebration(null)}
        />
      )}
    </div>
  )
}
