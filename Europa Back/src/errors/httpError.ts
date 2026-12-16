// error con status http. lo tiro desde los services y el middleware
// de errores arma la respuesta
export class HttpError extends Error {
  public readonly statusCode: number
  public readonly errors: string[]

  constructor(statusCode: number, message: string | string[]) {
    const list = Array.isArray(message) ? message : [message]
    super(list[0] ?? 'Error')
    this.statusCode = statusCode
    this.errors = list
    this.name = 'HttpError'
  }
}

export const BadRequest = (msg: string | string[]) => new HttpError(400, msg)
export const Unauthorized = (msg: string | string[] = 'No autenticado') => new HttpError(401, msg)
export const Forbidden = (msg: string | string[] = 'No autorizado') => new HttpError(403, msg)
export const NotFound = (msg: string | string[] = 'No encontrado') => new HttpError(404, msg)
export const Conflict = (msg: string | string[]) => new HttpError(409, msg)
