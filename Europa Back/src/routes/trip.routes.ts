import { Router } from 'express'
import { tripController } from '../controllers/trip.controller'
import { validate } from '../middlewares/validate'
import { createTripSchema, updateTripSchema, idParamSchema } from '../dtos/trip.dto'
import itineraryRoutes from './itinerary.routes'
import expenseRoutes from './expense.routes'

const router = Router()

router.get('/', tripController.list)
router.post('/', validate({ body: createTripSchema }), tripController.create)
router.get('/:id', validate({ params: idParamSchema }), tripController.get)
router.patch('/:id', validate({ params: idParamSchema, body: updateTripSchema }), tripController.update)
router.delete('/:id', validate({ params: idParamSchema }), tripController.remove)

// itinerario y gastos van adentro de cada viaje
router.use('/:tripId/itinerary', itineraryRoutes)
router.use('/:tripId/expenses', expenseRoutes)

export default router
