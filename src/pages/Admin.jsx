import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { CATEGORIES, DIFFICULTY } from '../lib/badges'

const EMPTY_FORM = {
  name: '', category: 'Blusas', difficulty: 1, description: '', reference_image: ''
}

export default function Admin({ projects, onProjectsChange }) {
  const [view, setView] = useState('projects') // 'projects' | 'students' | 'form'
  const [editingProject, setEditingProject] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [students, setStudents] = useState([])
  const [studentsProgress, setStudentsProgress] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditingProject(null)
    setView('form')
  }

  const openEdit = (project) => {
    setForm({ ...project })
    setEditingProject(project)
    setView('form')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    if (editingProject) {
      const { error } = await supabase.from('projects').update({
        name: form.name,
        category: form.category,
        difficulty: Number(form.difficulty),
        description: form.description,
        reference_image: form.reference_image || null,
      }).eq('id', editingProject.id)
      if (!error) onProjectsChange()
    } else {
      const { error } = await supabase.from('projects').insert({
        name: form.name,
        category: form.category,
        difficulty: Number(form.difficulty),
        description: form.description,
        reference_image: form.reference_image || null,
      })
      if (!error) onProjectsChange()
    }
    setSaving(false)
    setView('projects')
  }

  const handleDelete = async (id) => {
    await supabase.from('user_progress').delete().eq('project_id', id)
    await supabase.from('projects').delete().eq('id', id)
    setDeleteConfirm(null)
    onProjectsChange()
  }

  const loadStudents = async () => {
    setLoading(true)
    const { data: profiles } = await supabase.from('profiles').select('*').order('username')
    const { data: prog } = await supabase.from('user_progress').select('*').eq('completed', true)
    setStudents(profiles || [])
    setStudentsProgress(prog || [])
    setLoading(false)
  }

  useEffect(() => {
    if (view === 'students') loadStudents()
  }, [view])

  const studentStats = students.map(s => ({
    ...s,
    completed: studentsProgress.filter(p => p.user_id === s.id).length,
  })).sort((a, b) => b.completed - a.completed)

  return (
    <div className="px-4 py-5">
      <div className="flex items-center gap-2 mb-5">
        <span className="text-xl">⚙️</span>
        <h2 className="text-lg font-black text-gray-900">Panel de Admin</h2>
      </div>

      {/* View tabs */}
      {view !== 'form' && (
        <div className="flex rounded-xl bg-brand-50 p-1 mb-5 border border-brand-100">
          {[
            { id: 'projects', label: '🧵 Proyectos' },
            { id: 'students', label: '👩 Alumnas' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setView(t.id)}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                view === t.id ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* ===== PROJECTS VIEW ===== */}
      {view === 'projects' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">{projects.length} proyectos en total</p>
            <button
              onClick={openCreate}
              className="flex items-center gap-1.5 px-4 py-2 bg-brand-700 text-white text-sm font-bold rounded-xl active:scale-95 transition-transform"
            >
              + Nuevo proyecto
            </button>
          </div>

          <div className="space-y-2">
            {projects.map(p => {
              const diff = DIFFICULTY[p.difficulty]
              const cat = CATEGORIES.find(c => c.id === p.category)
              return (
                <div key={p.id} className="bg-white rounded-2xl p-3 border border-brand-100 flex items-center gap-3">
                  <div className="w-12 h-12 bg-brand-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                    {p.reference_image
                      ? <img src={p.reference_image} className="w-full h-full object-cover" alt="" />
                      : <span className="text-2xl">{cat?.icon || '🧵'}</span>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs text-gray-400">{cat?.icon} {p.category}</span>
                      {diff && (
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${diff.color}`}>
                          {diff.label}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="text-brand-700 text-sm font-semibold px-2 py-1 rounded-lg hover:bg-brand-50"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(p)}
                      className="text-red-500 text-sm font-semibold px-2 py-1 rounded-lg hover:bg-red-50"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ===== STUDENTS VIEW ===== */}
      {view === 'students' && (
        <div>
          <p className="text-sm text-gray-500 mb-4">{students.length} alumnas registradas</p>
          {loading ? (
            <div className="text-center py-8 text-gray-400">Cargando...</div>
          ) : (
            <div className="space-y-2">
              {studentStats.map((s, i) => {
                const pct = projects.length > 0 ? Math.round((s.completed / projects.length) * 100) : 0
                return (
                  <div key={s.id} className="bg-white rounded-2xl p-3 border border-brand-100">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 font-bold text-sm flex-shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-gray-800 truncate">
                            {s.username} {s.is_admin && <span className="text-xs text-brand-600">⚙️</span>}
                          </p>
                          <span className="text-xs text-gray-500 ml-2">{s.completed}/{projects.length}</span>
                        </div>
                        <div className="h-1.5 bg-brand-100 rounded-full mt-1.5">
                          <div className="h-1.5 bg-brand-600 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== PROJECT FORM ===== */}
      {view === 'form' && (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <button
              type="button"
              onClick={() => setView('projects')}
              className="text-brand-700 font-semibold text-sm"
            >
              ← Volver
            </button>
            <h3 className="font-bold text-gray-800">
              {editingProject ? 'Editar proyecto' : 'Nuevo proyecto'}
            </h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre del proyecto *</label>
            <input
              type="text"
              value={form.name}
              onChange={set('name')}
              required
              placeholder="Ej: Blusa victoriana con volados"
              className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Categoría *</label>
            <select
              value={form.category}
              onChange={set('category')}
              required
              className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
            >
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Dificultad *</label>
            <select
              value={form.difficulty}
              onChange={set('difficulty')}
              required
              className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
            >
              {[1, 2, 3, 4].map(d => (
                <option key={d} value={d}>{d} — {DIFFICULTY[d].label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Descripción</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              rows={3}
              placeholder="Descripción breve del proyecto"
              className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">URL de imagen de referencia</label>
            <input
              type="url"
              value={form.reference_image}
              onChange={set('reference_image')}
              placeholder="https://..."
              className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
            {form.reference_image && (
              <img
                src={form.reference_image}
                alt="Preview"
                className="mt-2 rounded-xl h-32 w-full object-cover border border-brand-200"
                onError={e => { e.target.style.display = 'none' }}
              />
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 bg-brand-700 text-white font-bold rounded-2xl text-base disabled:opacity-60 active:scale-95 transition-transform"
          >
            {saving ? 'Guardando...' : editingProject ? 'Guardar cambios' : 'Crear proyecto'}
          </button>
        </form>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={() => setDeleteConfirm(null)}>
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white rounded-3xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-gray-900 text-lg mb-2">¿Eliminar proyecto?</h3>
            <p className="text-sm text-gray-600 mb-5">
              Se eliminará <strong>{deleteConfirm.name}</strong> y todo el progreso de las alumnas asociado a él. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl text-sm font-bold"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
