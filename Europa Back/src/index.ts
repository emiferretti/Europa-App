import { createApp } from './app'
import { env } from './config/env'
import { prisma } from './lib/prisma'

async function main() {
  // primero me conecto a la base, si falla no levanto el server
  await prisma.$connect()
  console.log('Conectado a la base de datos')

  const app = createApp()

  const server = app.listen(env.PORT, () => {
    console.log(`Europa Back escuchando en http://localhost:${env.PORT}/api`)
  })

  // cierro todo bien cuando se corta el proceso (ctrl+c o render)
  const shutdown = async () => {
    console.log('\nCerrando servidor...')
    server.close()
    await prisma.$disconnect()
    process.exit(0)
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main().catch(async (err) => {
  console.error('No se pudo iniciar el servidor:', err)
  await prisma.$disconnect()
  process.exit(1)
})
