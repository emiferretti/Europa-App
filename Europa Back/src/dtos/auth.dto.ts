import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(80),
  email: z.string().trim().toLowerCase().email('Email invalido'),
  password: z
    .string()
    .min(8, 'La contrasena debe tener al menos 8 caracteres')
    .max(100)
    .regex(/[a-z]/, 'Debe incluir al menos una minuscula')
    .regex(/[A-Z]/, 'Debe incluir al menos una mayuscula')
    .regex(/[0-9]/, 'Debe incluir al menos un numero'),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email invalido'),
  password: z.string().min(1, 'La contrasena es obligatoria'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
