import { z } from 'zod'

// bcrypt solo usa los primeros 72 bytes de la contraseña: si dejo pasar mas,
// dos contraseñas distintas con el mismo comienzo valdrian igual.
const BCRYPT_MAX_BYTES = 72

// contraseñas muy usadas que rechazo aunque cumplan las reglas
const COMMON_PASSWORDS = new Set([
  'password1', 'password123', 'passw0rd', 'qwerty123', 'qwerty1234', 'abc12345',
  'abcd1234', 'admin123', 'welcome1', 'letmein1', 'iloveyou1', 'contrasena1',
  'contraseña1', 'europa2026', 'europa123', '12345678a', 'a12345678',
])

const byteLength = (value: string) => Buffer.byteLength(value, 'utf8')

// sin caracteres de control (saltos de linea, tabs, nulos, etc.)
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/

const emailField = z
  .string({ required_error: 'El email es obligatorio', invalid_type_error: 'Email invalido' })
  .trim()
  .toLowerCase()
  .min(1, 'El email es obligatorio')
  .max(254, 'El email es demasiado largo')
  .email('Email invalido')

const nameField = z
  .string({ required_error: 'El nombre es obligatorio', invalid_type_error: 'Nombre invalido' })
  .trim()
  .transform((value) => value.replace(/\s+/g, ' '))
  .pipe(
    z
      .string()
      .min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(80, 'El nombre puede tener hasta 80 caracteres')
      // letras de cualquier idioma, espacios, apostrofe, punto y guion
      .regex(/^[\p{L}\p{M}][\p{L}\p{M} '.-]*$/u, 'El nombre solo puede tener letras, espacios, apostrofes y guiones'),
  )

const newPasswordField = z
  .string({ required_error: 'La contraseña es obligatoria', invalid_type_error: 'Contraseña invalida' })
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .refine((value) => byteLength(value) <= BCRYPT_MAX_BYTES, 'La contraseña es demasiado larga (maximo 72 caracteres)')
  .refine((value) => !CONTROL_CHARS.test(value), 'La contraseña tiene caracteres no permitidos')
  .refine((value) => value.trim() === value, 'La contraseña no puede empezar ni terminar con espacios')
  .refine((value) => /[a-z]/.test(value), 'Debe incluir al menos una minuscula')
  .refine((value) => /[A-Z]/.test(value), 'Debe incluir al menos una mayuscula')
  .refine((value) => /[0-9]/.test(value), 'Debe incluir al menos un numero')
  .refine((value) => !COMMON_PASSWORDS.has(value.toLowerCase()), 'Esa contraseña es muy comun, elegi otra')

// .strict(): si mandan campos de mas (ej. "role": "admin") la request se rechaza
export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    password: newPasswordField,
  })
  .strict('Hay campos no permitidos en el pedido')
  .superRefine((data, ctx) => {
    const localPart = data.email.split('@')[0]
    if (localPart.length >= 4 && data.password.toLowerCase().includes(localPart)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: 'La contraseña no puede contener tu email',
      })
    }
  })

export const loginSchema = z
  .object({
    email: emailField,
    // en el login no repito las reglas de fuerza (podria bloquear cuentas viejas),
    // solo pongo un tope para que no manden textos gigantes
    password: z
      .string({ required_error: 'La contraseña es obligatoria', invalid_type_error: 'Contraseña invalida' })
      .min(1, 'La contraseña es obligatoria')
      .max(128, 'Email o contraseña incorrectos'),
  })
  .strict('Hay campos no permitidos en el pedido')

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
