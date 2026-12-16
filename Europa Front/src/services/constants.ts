// url del back. si esta VITE_API_URL uso esa, si no uso el mismo host de la
// pagina con el puerto 8080. asi anda en la pc y en el celu (con la ip de la pc)
function defaultApiUrl(): string {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:8080/api`
  }
  return 'http://localhost:8080/api'
}

export const REST_SERVER_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ?? defaultApiUrl()

export const TOKEN_KEY = 'europa-token'
export const USER_KEY = 'europa-user'
export const ACTIVE_TRIP_KEY = 'europa-active-trip'
// solo el email: la contraseña nunca se guarda en el navegador desde la app
export const REMEMBERED_EMAIL_KEY = 'europa-remembered-email'
