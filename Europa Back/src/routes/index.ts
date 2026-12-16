import { Router } from 'express'
import authRoutes from './auth.routes'
import tripRoutes from './trip.routes'
import { requireAuth } from '../middlewares/auth'

const router = Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'europa-back' })
})

// rutas sin login
router.use('/auth', authRoutes)

// todo lo de /trips necesita estar logueado
router.use('/trips', requireAuth, tripRoutes)

export default router
