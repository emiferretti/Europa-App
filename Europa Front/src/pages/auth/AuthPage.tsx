import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Circle, Eye, EyeOff, Plane, TriangleExclamationPoint } from 'lucide-react'
import { useAuth } from '../../features/auth/AuthContext'
import { getErrorMessage } from '../../services/apiAxios'
import { authService } from '../../services/authService'
import {
  EMAIL_MAX,
  NAME_MAX,
  PASSWORD_MAX,
  normalizeEmail,
  passwordRules,
  validateEmail,
  validateLoginPassword,
  validateName,
  validateNewPassword,
} from '../../utils/authValidation'

type Mode = 'login' | 'register'
type Field = 'name' | 'email' | 'password' | 'confirm'
type FieldErrors = Partial<Record<Field, string>>

export default function AuthPage() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()

  const rememberedEmail = authService.getRememberedEmail()

  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState(rememberedEmail)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberEmail, setRememberEmail] = useState(true)
  const [capsLock, setCapsLock] = useState(false)
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isRegister = mode === 'register'

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {}
    const emailError = validateEmail(email)
    if (emailError) errors.email = emailError

    if (isRegister) {
      const nameError = validateName(name)
      if (nameError) errors.name = nameError
      const passwordError = validateNewPassword(password, email)
      if (passwordError) errors.password = passwordError
      if (!confirm) errors.confirm = 'Repetí la contraseña'
      else if (confirm !== password) errors.confirm = 'Las contraseñas no coinciden'
    } else {
      const passwordError = validateLoginPassword(password)
      if (passwordError) errors.password = passwordError
    }
    return errors
  }

  const fieldErrors = validate()
  // muestro el error de un campo recien cuando el usuario salio de el o intento enviar
  const visibleError = (field: Field) =>
    (submitted || touched[field]) ? fieldErrors[field] : undefined
  const markTouched = (field: Field) => setTouched((prev) => ({ ...prev, [field]: true }))

  const checkCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(event.getModifierState?.('CapsLock') ?? false)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (loading) return
    setSubmitted(true)
    setError('')
    if (Object.keys(fieldErrors).length > 0) return

    const cleanEmail = normalizeEmail(email)
    const cleanName = name.trim().replace(/\s+/g, ' ')

    setLoading(true)
    try {
      if (isRegister) {
        await signUp({ name: cleanName, email: cleanEmail, password })
      } else {
        await signIn({ email: cleanEmail, password })
      }
      authService.setRememberedEmail(rememberEmail ? cleanEmail : null)
      await authService.offerToSaveCredentials(cleanEmail, password, isRegister ? cleanName : undefined)
      navigate('/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
      // por seguridad, ante un login fallido borro la contraseña escrita
      if (!isRegister) {
        setPassword('')
        setSubmitted(false)
        setTouched((prev) => ({ ...prev, password: false }))
      }
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register')
    setPassword('')
    setConfirm('')
    setShowPassword(false)
    setTouched({})
    setSubmitted(false)
    setError('')
  }

  const rules = passwordRules(password)

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-quote">
          <span className="eyebrow light">Tu próximo viaje</span>
          <p>Europa, organizada en un solo lugar.</p>
        </div>
      </div>

      <div className="auth-panel">
        <form className="auth-form" onSubmit={submit} noValidate>
          <div className="brand">
            <span className="brand-mark"><Plane size={18} /></span>
            Europa
          </div>
          <h1>{isRegister ? 'Creá tu cuenta' : rememberedEmail ? '¡Hola de nuevo!' : 'Iniciá sesión'}</h1>
          <p className="auth-sub">
            {isRegister
              ? 'Registrate para empezar a planificar tu viaje.'
              : 'Ingresá para ver tu itinerario, gastos y mapa.'}
          </p>

          {isRegister && (
            <label>
              Nombre
              <input
                id="name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => markTouched('name')}
                placeholder="Tu nombre"
                autoComplete="name"
                maxLength={NAME_MAX}
                aria-invalid={!!visibleError('name')}
                aria-describedby="name-error"
                disabled={loading}
                required
              />
              {visibleError('name') && <span id="name-error" className="field-error">{visibleError('name')}</span>}
            </label>
          )}

          <label>
            Email
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => markTouched('email')}
              placeholder="email@ejemplo.com"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={EMAIL_MAX}
              aria-invalid={!!visibleError('email')}
              aria-describedby="email-error"
              disabled={loading}
              required
            />
            {visibleError('email') && <span id="email-error" className="field-error">{visibleError('email')}</span>}
          </label>

          <label>
            Contraseña
            <div className="password-field">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => { markTouched('password'); setCapsLock(false) }}
                onKeyDown={checkCapsLock}
                onKeyUp={checkCapsLock}
                placeholder={isRegister ? 'Creá una contraseña' : 'Ingresá tu contraseña'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={PASSWORD_MAX}
                aria-invalid={!!visibleError('password')}
                aria-describedby="password-error"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {capsLock && (
              <span className="caps-warning">
                <TriangleExclamationPoint size={14} /> Tenés activado Bloq Mayús
              </span>
            )}
            {visibleError('password') && <span id="password-error" className="field-error">{visibleError('password')}</span>}
          </label>

          {isRegister && (
            <ul className="password-rules" aria-label="Requisitos de la contraseña">
              {rules.map((rule) => (
                <li key={rule.label} className={rule.ok ? 'ok' : ''}>
                  {rule.ok ? <Check size={13} /> : <Circle size={13} />} {rule.label}
                </li>
              ))}
            </ul>
          )}

          {isRegister && (
            <label>
              Repetir contraseña
              <input
                id="confirm"
                name="confirm"
                type={showPassword ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onBlur={() => markTouched('confirm')}
                placeholder="Repetí la contraseña"
                autoComplete="new-password"
                maxLength={PASSWORD_MAX}
                aria-invalid={!!visibleError('confirm')}
                aria-describedby="confirm-error"
                disabled={loading}
                required
              />
              {visibleError('confirm') && <span id="confirm-error" className="field-error">{visibleError('confirm')}</span>}
            </label>
          )}

          <label className="remember-row">
            <input
              type="checkbox"
              checked={rememberEmail}
              onChange={(e) => setRememberEmail(e.target.checked)}
              disabled={loading}
            />
            Recordar mi email en este dispositivo
          </label>

          {error && <div className="auth-error" role="alert">{error}</div>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Procesando…' : isRegister ? 'Crear cuenta' : 'Entrar'}
          </button>

          <p className="auth-switch">
            {isRegister ? '¿Ya tenés cuenta?' : '¿No tenés cuenta?'}{' '}
            <button type="button" onClick={switchMode} disabled={loading}>
              {isRegister ? 'Iniciá sesión' : 'Registrate'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
