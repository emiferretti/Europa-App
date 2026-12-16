import { Router } from 'express'
import { expenseController } from '../controllers/expense.controller'
import { validate } from '../middlewares/validate'
import { createExpenseSchema, updateExpenseSchema } from '../dtos/expense.dto'
import { tripIdParamSchema, tripItemParamsSchema } from '../dtos/itinerary.dto'

const router = Router({ mergeParams: true })

router.get('/', validate({ params: tripIdParamSchema }), expenseController.list)
router.get('/summary', validate({ params: tripIdParamSchema }), expenseController.summary)

router.post(
  '/',
  validate({ params: tripIdParamSchema, body: createExpenseSchema }),
  expenseController.create,
)

router.patch(
  '/:id',
  validate({ params: tripItemParamsSchema, body: updateExpenseSchema }),
  expenseController.update,
)

router.delete('/:id', validate({ params: tripItemParamsSchema }), expenseController.remove)

export default router
