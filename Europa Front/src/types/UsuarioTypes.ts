export interface Usuario {
  id: string
  name: string
  email: string
}

export interface AuthResponse {
  token: string
  user: Usuario
}

export interface LoginData {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
}
