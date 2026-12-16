import { PrismaClient } from '@prisma/client'
import { isProd } from '../config/env'

// una sola instancia de prisma para toda la app
export const prisma = new PrismaClient({
  log: isProd ? ['error'] : ['query', 'warn', 'error'],
})
