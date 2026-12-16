// mismas reglas que valida el back (Europa Back/src/dtos/auth.dto.ts).
// el back vuelve a validar todo: esto es para avisar antes y mas claro.

export const EMAIL_MAX = 254
export const NAME_MAX = 80
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} '.-]*$/u

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

export function validateEmail(email: string): string | null {
  const value = normalizeEmail(email)
  if (!value) return 'Ingresá tu email'
  if (value.length > EMAIL_MAX) return 'El email es demasiado largo'
  if (!EMAIL_RE.test(value)) return 'Ese email no parece válido'
  return null
}

export function validateName(name: string): string | null {
  const value = name.trim().replace(/\s+/g, ' ')
  if (!value) return 'Ingresá tu nombre'
  if (value.length < 2) return 'El nombre debe tener al menos 2 letras'
  if (value.length > NAME_MAX) return `El nombre puede tener hasta ${NAME_MAX} caracteres`
  if (!NAME_RE.test(value)) return 'Usá solo letras, espacios, apóstrofes y guiones'
  return null
}

export interface PasswordRule {
  label: string
  ok: boolean
}

export function passwordRules(password: string): PasswordRule[] {
  return [
    { label: `Al menos ${PASSWORD_MIN} caracteres`, ok: password.length >= PASSWORD_MIN },
    { label: 'Una mayúscula', ok: /[A-Z]/.test(password) },
    { label: 'Una minúscula', ok: /[a-z]/.test(password) },
    { label: 'Un número', ok: /[0-9]/.test(password) },
  ]
}

export function validateNewPassword(password: string, email: string): string | null {
  if (!password) return 'Ingresá una contraseña'
  if (new TextEncoder().encode(password).length > PASSWORD_MAX) {
    return `La contraseña puede tener hasta ${PASSWORD_MAX} caracteres`
  }
  if (password.trim() !== password) return 'La contraseña no puede empezar ni terminar con espacios'
  if (passwordRules(password).some((rule) => !rule.ok)) {
    return 'La contraseña no cumple todos los requisitos'
  }
  const localPart = normalizeEmail(email).split('@')[0] ?? ''
  if (localPart.length >= 4 && password.toLowerCase().includes(localPart)) {
    return 'La contraseña no puede contener tu email'
  }
  return null
}

export function validateLoginPassword(password: string): string | null {
  if (!password) return 'Ingresá tu contraseña'
  return null
}
