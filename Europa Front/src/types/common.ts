// mismo formato de respuesta que el ResultDTO del back
export interface ResultDTO<T> {
  success: boolean
  payload: T | null
  errors: string[]
  warnings: string[]
}
