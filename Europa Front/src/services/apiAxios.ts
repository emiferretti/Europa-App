import axios, { AxiosError, type AxiosResponse } from 'axios'
import { REST_SERVER_URL, TOKEN_KEY, USER_KEY } from './constants'
import type { ResultDTO } from '../types/common'

export const api = axios.create({
  baseURL: REST_SERVER_URL,
})

// le agrego el token a cada pedido si estoy logueado
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// si el back responde 401 (token vencido o invalido) borro la sesion y vuelvo al login
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

// saca el payload de la respuesta. si vino con error lo tiro
// con los mensajes que mando el back
export function unwrap<T>(response: AxiosResponse<ResultDTO<T>>): T {
  const data = response.data
  if (!data.success || data.payload === null) {
    throw new Error(data.errors.join('\n') || 'Error desconocido')
  }
  return data.payload
}

// arma un mensaje entendible para mostrar en pantalla
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ResultDTO<unknown> | undefined
    if (data?.errors?.length) return data.errors.join('\n')
    if (!error.response) return 'No se pudo conectar con el servidor. ¿Está corriendo el backend?'
    return 'Ocurrió un error en el servidor.'
  }
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado.'
}
