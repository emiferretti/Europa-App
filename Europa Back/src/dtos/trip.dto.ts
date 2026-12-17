import { z } from 'zod'

// ciudades del recorrido: hasta 40, sin repetir, cada una de hasta 80 caracteres
const citiesField = z
  .array(z.string().trim().min(1, 'Ciudad vacia').max(80, 'Nombre de ciudad demasiado largo'))
  .max(40, 'Un viaje puede tener hasta 40 ciudades')
  .refine((list) => new Set(list).size === list.length, 'Hay ciudades repetidas')

const hexColor = z.string().regex(/^#([0-9a-fA-F]{6})$/, 'Color hex invalido (ej: #F47C48)')

export const createTripSchema = z
  .object({
    title: z.string().trim().min(2, 'El titulo es obligatorio').max(120),
    cities: citiesField.default([]),
    startDate: z.coerce.date({ invalid_type_error: 'Fecha de inicio invalida' }),
    endDate: z.coerce.date({ invalid_type_error: 'Fecha de fin invalida' }),
    budget: z.coerce.number().nonnegative('El presupuesto no puede ser negativo').default(0),
    currency: z.string().trim().length(3, 'Usar codigo de 3 letras (ej: EUR)').toUpperCase().default('EUR'),
    companions: z.coerce.number().int().min(1, 'Debe haber al menos 1 viajero').max(50).default(1),
    accent: hexColor.default('#F47C48'),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'La fecha de fin debe ser posterior o igual a la de inicio',
    path: ['endDate'],
  })

// en el update todo es opcional, pero si mandan las dos fechas igual
// controlo que la de fin no sea antes que la de inicio
export const updateTripSchema = z
  .object({
    title: z.string().trim().min(2).max(120).optional(),
    cities: citiesField.optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    budget: z.coerce.number().nonnegative().optional(),
    currency: z.string().trim().length(3).toUpperCase().optional(),
    companions: z.coerce.number().int().min(1).max(50).optional(),
    accent: hexColor.optional(),
  })
  .refine((d) => !(d.startDate && d.endDate) || d.endDate >= d.startDate, {
    message: 'La fecha de fin debe ser posterior o igual a la de inicio',
    path: ['endDate'],
  })

export const idParamSchema = z.object({
  id: z.string().uuid('Id invalido'),
})

export type CreateTripInput = z.infer<typeof createTripSchema>
export type UpdateTripInput = z.infer<typeof updateTripSchema>
