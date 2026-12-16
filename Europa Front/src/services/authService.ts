import { api, unwrap } from './apiAxios'
import { TOKEN_KEY, USER_KEY } from './constants'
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
    return raw ? (JSON.parse(raw) as Usuario) : null
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  },
}
