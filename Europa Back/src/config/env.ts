import dotenv from 'dotenv'
import { z } from 'zod'

dotenv.config()

// valido las variables del .env al arrancar, si falta alguna el server
// no levanta y te dice cual es
const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(8080),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
    JWT_SECRET: z.string().min(16, 'JWT_SECRET debe tener al menos 16 caracteres'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
  })
  // en produccion exijo una clave JWT larga (la que genera Render tiene de sobra)
  .refine((e) => e.NODE_ENV !== 'production' || e.JWT_SECRET.length >= 32, {
    path: ['JWT_SECRET'],
    message: 'En produccion JWT_SECRET debe tener al menos 32 caracteres',
  })

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Variables de entorno invalidas:')
  console.error(parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = parsed.data
export const isProd = env.NODE_ENV === 'production'
