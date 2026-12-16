import { api, unwrap } from './apiAxios'
import { REMEMBERED_EMAIL_KEY, TOKEN_KEY, USER_KEY } from './constants'
import type { ResultDTO } from '../types/common'
import type { AuthResponse, LoginData, RegisterData, Usuario } from '../types/UsuarioTypes'

function persistSession(auth: AuthResponse) {
  localStorage.setItem(TOKEN_KEY, auth.token)
  localStorage.setItem(USER_KEY, JSON.stringify(auth.user))
}

export const authService = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const res = await api.post<ResultDTO<AuthResponse>>('/auth/register', data)
    const auth = unwrap(res)
    persistSession(auth)
    return auth
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const res = await api.post<ResultDTO<AuthResponse>>('/auth/login', data)
    const auth = unwrap(res)
    persistSession(auth)
    return auth
  },

  async me(): Promise<Usuario> {
    const res = await api.get<ResultDTO<Usuario>>('/auth/me')
    return unwrap(res)
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },

  getStoredUser(): Usuario | null {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as Usuario
    } catch {
      // si el dato guardado esta roto no rompo la app, solo pido login de nuevo
      localStorage.removeItem(USER_KEY)
      return null
    }
  },

  // "recordar mi email": solo guardo el email, nunca la contraseña
  getRememberedEmail(): string {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? ''
  },

  setRememberedEmail(email: string | null) {
    if (email) localStorage.setItem(REMEMBERED_EMAIL_KEY, email)
    else localStorage.removeItem(REMEMBERED_EMAIL_KEY)
  },

  // le pido al gestor de contraseñas del navegador (Chrome, Edge, Android)
  // que ofrezca guardar los datos. El navegador los guarda cifrados y los
  // autocompleta la proxima vez; la app nunca guarda la contraseña.
  async offerToSaveCredentials(email: string, password: string, name?: string) {
    const PasswordCredentialCtor = (window as unknown as {
      PasswordCredential?: new (data: { id: string; password: string; name?: string }) => Credential
    }).PasswordCredential
    if (!PasswordCredentialCtor || !navigator.credentials?.store) return
    try {
      await navigator.credentials.store(new PasswordCredentialCtor({ id: email, password, name }))
    } catch {
      // si el navegador no lo permite no pasa nada, el login ya funciono
    }
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  },
}
