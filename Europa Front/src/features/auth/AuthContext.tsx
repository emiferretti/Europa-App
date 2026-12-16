import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authService } from '../../services/authService'
import type { LoginData, RegisterData, Usuario } from '../../types/UsuarioTypes'

interface AuthContextValue {
  user: Usuario | null
  loading: boolean
  signIn: (data: LoginData) => Promise<void>
  signUp: (data: RegisterData) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(() => authService.getStoredUser())
  const [loading, setLoading] = useState(true)

  // si hay token guardado chequeo con /auth/me que siga valido
  useEffect(() => {
    if (!authService.getToken()) {
      setLoading(false)
      return
    }
    authService
      .me()
      .then((me) => setUser(me))
      .catch(() => {
        authService.logout()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const signIn = async (data: LoginData) => {
    const auth = await authService.login(data)
    setUser(auth.user)
  }

  const signUp = async (data: RegisterData) => {
    const auth = await authService.register(data)
    setUser(auth.user)
  }

  const signOut = () => {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
