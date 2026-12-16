import { Router } from 'express'
import { itineraryController } from '../controllers/itinerary.controller'
import { validate } from '../middlewares/validate'
import {
  createItineraryItemSchema,
  updateItineraryItemSchema,
  tripIdParamSchema,
  tripItemParamsSchema,
} from '../dtos/itinerary.dto'

// mergeParams para poder leer el :tripId que viene de /trips/:tripId
const router = Router({ mergeParams: true })

router.get('/', validate({ params: tripIdParamSchema }), itineraryController.list)

router.post(
  '/',
  validate({ params: tripIdParamSchema, body: createItineraryItemSchema }),
  itineraryController.create,
)

router.patch(
  '/:id',
  validate({ params: tripItemParamsSchema, body: updateItineraryItemSchema }),
  itineraryController.update,
)

router.delete('/:id', validate({ params: tripItemParamsSchema }), itineraryController.remove)

export default router
