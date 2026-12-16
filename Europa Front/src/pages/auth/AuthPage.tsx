import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plane } from 'lucide-react'
import { useAuth } from '../../features/auth/AuthContext'
import { getErrorMessage } from '../../services/apiAxios'

type Mode = 'login' | 'register'

export default function AuthPage() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await signIn({ email, password })
      } else {
        await signUp({ name, email, password })
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-quote">
          <span className="eyebrow light">Tu próximo viaje</span>
          <p>Europa, organizada en un solo lugar.</p>
        </div>
      </div>

      <div className="auth-panel">
        <form className="auth-form" onSubmit={submit}>
          <div className="brand">
            <span className="brand-mark"><Plane size={18} /></span>
            Europa
          </div>
          <h1>{mode === 'login' ? 'Iniciá sesión' : 'Creá tu cuenta'}</h1>
          <p className="auth-sub">
            {mode === 'login'
              ? 'Ingresá para ver tu itinerario, gastos y mapa.'
              : 'Registrate para empezar a planificar tu viaje.'}
          </p>

          {mode === 'register' && (
            <label>
              Nombre
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                autoComplete="name"
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@ejemplo.com"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </label>

          {mode === 'register' && (
            <small className="hint">
              Mínimo 8 caracteres, con mayúscula, minúscula y número.
            </small>
          )}

          {error && <div className="auth-error">{error}</div>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Procesando…' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>

          <p className="auth-switch">
            {mode === 'login' ? '¿No tenés cuenta?' : '¿Ya tenés cuenta?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login')
                setError('')
              }}
            >
              {mode === 'login' ? 'Registrate' : 'Iniciá sesión'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
