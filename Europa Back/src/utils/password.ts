import bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'

// costo de bcrypt: mas alto = mas lento para quien intente adivinar contraseñas.
// 11 es un buen equilibrio para el servidor gratis de Render.
const SALT_ROUNDS = 11

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

// true si el hash se hizo con un costo menor al actual (ej. usuarios viejos con 10)
export function needsRehash(hash: string): boolean {
  try {
    return bcrypt.getRounds(hash) < SALT_ROUNDS
  } catch {
    return false
  }
}

// hash de una contraseña aleatoria que nadie conoce. Cuando el email no existe
// comparo contra este, asi el login tarda lo mismo exista o no el usuario.
const dummyHash = bcrypt.hash(randomBytes(32).toString('hex'), SALT_ROUNDS)

export async function fakeVerify(plain: string): Promise<false> {
  await bcrypt.compare(plain, await dummyHash)
  return false
}
