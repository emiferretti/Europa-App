import { z } from 'zod'

const itineraryType = z.enum(['PLANE', 'TRAIN', 'SHIP', 'BUS', 'HOTEL', 'PLACE'])
const itineraryStatus = z.enum(['PENDING', 'CONFIRMED'])

export const createItineraryItemSchema = z.object({
  date: z.coerce.date({ invalid_type_error: 'Fecha invalida' }),
  title: z.string().trim().min(1, 'El titulo es obligatorio').max(120),
  detail: z.string().trim().max(500).default(''),
  city: z.string().trim().min(1, 'La ciudad es obligatoria').max(120),
  type: itineraryType.default('PLACE'),
  status: itineraryStatus.default('PENDING'),
  order: z.coerce.number().int().min(0).default(0),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
})

export const updateItineraryItemSchema = z.object({
  date: z.coerce.date().optional(),
  title: z.string().trim().min(1).max(120).optional(),
  detail: z.string().trim().max(500).optional(),
  city: z.string().trim().min(1).max(120).optional(),
  type: itineraryType.optional(),
  status: itineraryStatus.optional(),
  order: z.coerce.number().int().min(0).optional(),
  lat: z.coerce.number().min(-90).max(90).nullable().optional(),
  lng: z.coerce.number().min(-180).max(180).nullable().optional(),
})

export const tripIdParamSchema = z.object({
  tripId: z.string().uuid('Id de viaje invalido'),
})

export const tripItemParamsSchema = z.object({
  tripId: z.string().uuid('Id de viaje invalido'),
  id: z.string().uuid('Id de item invalido'),
})

export type CreateItineraryItemInput = z.infer<typeof createItineraryItemSchema>
export type UpdateItineraryItemInput = z.infer<typeof updateItineraryItemSchema>
