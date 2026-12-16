import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import routes from './routes'
import { errorHandler, notFoundHandler } from './middlewares/error'
import { env } from './config/env'

export function createApp() {
  const app = express()

  // render tiene un proxy adelante, sin esto el rate limit toma la ip del proxy
  app.set('trust proxy', 1)

  // lo usa render para saber si el server esta andando
  app.get('/health', (_req, res) => {
    res.json({ ok: true })
  })

  // headers de seguridad
  app.use(helmet())

  // en dev dejo pasar cualquier origen asi lo pruebo desde el celu con la ip de la pc.
  // en produccion solo los que estan en CORS_ORIGIN
  const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim())
  app.use(
    cors({
      origin: env.NODE_ENV === 'development' ? true : allowedOrigins,
      credentials: true,
    }),
  )

  // limite de 1mb para el body (en login/registro alcanza con 10kb)
  app.use('/api/auth', express.json({ limit: '10kb' }))
  app.use(express.json({ limit: '1mb' }))

  const tooMany = (msg: string) => ({ success: false, payload: null, errors: [msg], warnings: [] })

  // limite general de pedidos a la api
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: tooMany('Demasiados pedidos, espera unos minutos'),
  })

  // en login y registro mas estricto, por si alguien prueba contraseñas a lo bruto (por IP)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: tooMany('Demasiados intentos, espera unos minutos'),
  })

  // ademas, por cuenta: si alguien prueba muchas contraseñas sobre el mismo
  // email (aunque cambie de IP) bloqueo esa cuenta 15 minutos.
  // solo cuentan los intentos fallidos.
  const loginPerEmailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 8,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    skip: (req) => typeof req.body?.email !== 'string',
    keyGenerator: (req) => `login:${String(req.body.email).trim().toLowerCase()}`,
    message: tooMany('Demasiados intentos fallidos para esta cuenta, proba de nuevo en 15 minutos'),
  })

  app.use('/api', apiLimiter)
  app.use('/api/auth/login', authLimiter, loginPerEmailLimiter)
  app.use('/api/auth/register', authLimiter)

  app.use('/api', routes)

  // esto tiene que ir siempre al final
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
