import { useState } from 'react'
import { supabase } from '../lib/supabase'

const ADMIN_CODE = 'ACADEMIA2025'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ email: '', password: '', username: '', adminCode: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleLogin = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
    if (error) setError('Email o contraseña incorrectos.')
    setLoading(false)
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)

    if (!form.username.trim()) { setError('Ingresá tu nombre.'); setLoading(false); return }
    if (form.password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); setLoading(false); return }

    const isAdmin = form.adminCode.trim() === ADMIN_CODE

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { username: form.username, is_admin: isAdmin } },
    })

    if (signUpError) { setError(signUpError.message); setLoading(false); return }

    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        username: form.username,
        is_admin: isAdmin,
      })
      setSuccess('¡Registro exitoso! Revisá tu email para confirmar tu cuenta.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🧵</div>
          <h1 className="text-2xl font-black text-brand-700">Academia de Indumentaria</h1>
          <p className="text-gray-500 text-sm mt-1">Seguí tu progreso de costura</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-brand-100 p-6">
          {/* Tabs */}
          <div className="flex rounded-xl bg-brand-50 p-1 mb-6">
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); setSuccess('') }}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                  mode === m ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500'
                }`}
              >
                {m === 'login' ? 'Ingresar' : 'Registrarse'}
              </button>
            ))}
          </div>

          {success ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-3">✅</div>
              <p className="text-green-700 font-semibold text-sm">{success}</p>
              <button onClick={() => { setSuccess(''); setMode('login') }} className="mt-4 text-brand-700 text-sm underline">
                Ir a iniciar sesión
              </button>
            </div>
          ) : (
            <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Tu nombre</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={set('username')}
                    placeholder="Ej: Lucía Fernández"
                    required
                    className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="tu@email.com"
                  required
                  className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Contraseña</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Mínimo 6 caracteres"
                  required
                  className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Código de administradora <span className="text-gray-400 font-normal">(opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.adminCode}
                    onChange={set('adminCode')}
                    placeholder="Solo si sos Yamila"
                    className="w-full border border-brand-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                  />
                </div>
              )}

              {error && (
                <p className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-brand-700 text-white font-bold rounded-2xl text-base disabled:opacity-60 active:scale-95 transition-transform mt-2"
              >
                {loading ? '...' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          @coseconyami · Academia de Indumentaria
        </p>
      </div>
    </div>
  )
}
