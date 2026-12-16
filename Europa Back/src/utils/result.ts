// formato de respuesta que uso en toda la api, asi el front siempre
// recibe lo mismo: success, payload, errors y warnings
export interface ResultDTO<T = unknown> {
  success: boolean
  payload: T | null
  errors: string[]
  warnings: string[]
}

export function ok<T>(payload: T, warnings: string[] = []): ResultDTO<T> {
  return { success: true, payload, errors: [], warnings }
}

export function fail(errors: string | string[]): ResultDTO<null> {
  return {
    success: false,
    payload: null,
    errors: Array.isArray(errors) ? errors : [errors],
    warnings: [],
  }
}
