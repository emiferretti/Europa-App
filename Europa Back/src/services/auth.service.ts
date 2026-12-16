import { userRepository } from '../repositories/user.repository'
import { fakeVerify, hashPassword, needsRehash, verifyPassword } from '../utils/password'
import { signToken } from '../utils/jwt'
import { Conflict, Unauthorized } from '../errors/httpError'
import type { LoginInput, RegisterInput } from '../dtos/auth.dto'

interface PublicUser {
  id: string
  name: string
  email: string
}

interface AuthResult {
  token: string
  user: PublicUser
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await userRepository.findByEmail(input.email)
    if (existing) {
      throw Conflict('Ya existe una cuenta con ese email')
    }

    const passwordHash = await hashPassword(input.password)
    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    })

    return buildAuthResult(user)
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await userRepository.findByEmail(input.email)

    // mismo mensaje y mismo tiempo de respuesta exista o no el email,
    // asi no se puede averiguar que emails estan registrados
    const valid = user
      ? await verifyPassword(input.password, user.passwordHash)
      : await fakeVerify(input.password)

    if (!user || !valid) {
      throw Unauthorized('Email o contraseña incorrectos')
    }

    // si el hash es de antes de subir el costo de bcrypt, lo actualizo
    if (needsRehash(user.passwordHash)) {
      const passwordHash = await hashPassword(input.password)
      await userRepository.updatePasswordHash(user.id, passwordHash)
    }

    return buildAuthResult(user)
  },

  async me(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId)
    if (!user) throw Unauthorized('Usuario no encontrado')
    return { id: user.id, name: user.name, email: user.email }
  },
}

function buildAuthResult(user: { id: string; name: string; email: string }): AuthResult {
  const token = signToken({ sub: user.id, email: user.email })
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email },
  }
}
