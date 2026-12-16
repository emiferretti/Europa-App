import { z } from 'zod'

const category = z.enum([
  'ACCOMMODATION',
  'TRANSPORT',
  'FOOD',
  'ACTIVITIES',
  'SHOPPING',
  'OTHER',
])

export const createExpenseSchema = z.object({
  name: z.string().trim().min(1, 'El nombre del gasto es obligatorio').max(120),
  amount: z.coerce.number().positive('El importe debe ser mayor a 0'),
  currency: z.string().trim().length(3, 'Usar codigo de 3 letras (ej: EUR)').toUpperCase().default('EUR'),
  category: category.default('OTHER'),
  city: z.string().trim().max(120).default(''),
  date: z.coerce.date({ invalid_type_error: 'Fecha invalida' }).default(() => new Date()),
})

export const updateExpenseSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  amount: z.coerce.number().positive().optional(),
  currency: z.string().trim().length(3).toUpperCase().optional(),
  category: category.optional(),
  city: z.string().trim().max(120).optional(),
  date: z.coerce.date().optional(),
})

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>
