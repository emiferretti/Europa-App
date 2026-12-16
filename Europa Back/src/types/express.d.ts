// agrego user al Request de express (lo carga el middleware de auth)
import 'express'

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
      }
    }
  }
}

export {}
