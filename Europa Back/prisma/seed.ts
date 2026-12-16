import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = 'demo@europa.app'
  const passwordHash = await bcrypt.hash('Europa2026', 10)

  // usuario de prueba, si ya existe no lo vuelve a crear
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: 'Viajero Demo', email, passwordHash },
  })

  // si ya corri el seed antes no duplico el viaje
  const existing = await prisma.trip.findFirst({
    where: { userId: user.id, title: 'Europa en pareja 2027' },
  })
  if (existing) {
    console.log('Seed ya aplicado. Usuario demo:', email, '/ Europa2026')
    return
  }

  const trip = await prisma.trip.create({
    data: {
      userId: user.id,
      title: 'Europa en pareja 2027',
      cities: JSON.stringify(['Madrid', 'Viena', 'Atenas', 'Roma', 'Venecia']),
      startDate: new Date('2027-02-23'),
      endDate: new Date('2027-03-25'),
      budget: 2050,
      currency: 'EUR',
      companions: 2,
      accent: '#F47C48',
    },
  })

  const itinerary = [
    { date: new Date('2027-02-23'), title: 'Vuelo a Madrid', detail: 'EZE → MAD', city: 'Madrid', type: 'PLANE', status: 'CONFIRMED', order: 0, lat: 40.4168, lng: -3.7038 },
    { date: new Date('2027-02-28'), title: 'Viena', detail: 'City tour y opera', city: 'Viena', type: 'PLANE', status: 'CONFIRMED', order: 1, lat: 48.2082, lng: 16.3738 },
    { date: new Date('2027-03-05'), title: 'Atenas', detail: 'Acropolis', city: 'Atenas', type: 'PLANE', status: 'PENDING', order: 2, lat: 37.9838, lng: 23.7275 },
    { date: new Date('2027-03-15'), title: 'Roma', detail: 'Coliseo y Vaticano', city: 'Roma', type: 'TRAIN', status: 'PENDING', order: 3, lat: 41.9028, lng: 12.4964 },
    { date: new Date('2027-03-22'), title: 'Venecia', detail: 'Gondolas', city: 'Venecia', type: 'TRAIN', status: 'PENDING', order: 4, lat: 45.4408, lng: 12.3155 },
  ]
  for (const item of itinerary) {
    await prisma.itineraryItem.create({ data: { ...item, tripId: trip.id } })
  }

  const expenses = [
    { name: 'Hotel Madrid Centro', amount: 420, currency: 'EUR', category: 'ACCOMMODATION', city: 'Madrid', date: new Date('2027-02-23') },
    { name: 'Tren a Roma', amount: 86, currency: 'EUR', category: 'TRANSPORT', city: 'Roma', date: new Date('2027-03-15') },
    { name: 'Cena centro', amount: 54, currency: 'EUR', category: 'FOOD', city: 'Madrid', date: new Date('2027-02-24') },
  ]
  for (const expense of expenses) {
    await prisma.expense.create({ data: { ...expense, tripId: trip.id } })
  }

  console.log('Seed listo. Usuario demo:', email, '/ contrasena: Europa2026')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
