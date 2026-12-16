import { Router } from 'express'
import { authController } from '../controllers/auth.controller'
import { validate } from '../middlewares/validate'
import { requireAuth } from '../middlewares/auth'
import { loginSchema, registerSchema } from '../dtos/auth.dto'

const router = Router()

router.post('/register', validate({ body: registerSchema }), authController.register)
router.post('/login', validate({ body: loginSchema }), authController.login)
router.get('/me', requireAuth, authController.me)

export default router
