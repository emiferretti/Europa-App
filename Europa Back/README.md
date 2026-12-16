# Europa Back

API de la app del viaje a Europa: usuarios, viajes, itinerario y gastos.

## Tecnologias

- Node + Express + TypeScript
- PostgreSQL con Prisma
- JWT para el login y bcrypt para las contraseñas
- Zod para validar lo que llega a cada endpoint
- helmet, cors y rate limit

## Carpetas

```
src/
  config/        variables de entorno (validadas con zod)
  lib/           cliente de prisma
  dtos/          schemas de zod
  repositories/  consultas a la base
  services/      logica y control de que cada viaje sea del usuario
  controllers/   reciben el pedido y llaman al service
  routes/        endpoints
  middlewares/   auth, validacion y manejo de errores
  errors/        HttpError
  utils/         respuesta comun, jwt, password, asyncHandler
  app.ts         arma express
  index.ts       arranca el server
prisma/
  schema.prisma  tablas
  seed.ts        datos de prueba
```

Todas las respuestas tienen la misma forma:

```json
{ "success": true, "payload": {}, "errors": [], "warnings": [] }
```

## Como correrlo

```bash
npm install
cp .env.example .env   # completar DATABASE_URL y JWT_SECRET
npm run db:up          # postgres con docker (si no usas Neon)
npm run prisma:migrate
npm run db:seed        # opcional, carga un viaje de ejemplo
npm run dev
```

Queda en `http://localhost:8080/api`.

Usuario de prueba del seed: `demo@europa.app` / `Europa2026`

## Endpoints

| Metodo | Ruta | Que hace | Login |
|--------|------|----------|-------|
| GET | `/api/health` | Estado del server | No |
| POST | `/api/auth/register` | Registro | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Usuario actual | Si |
| GET | `/api/trips` | Lista de viajes | Si |
| POST | `/api/trips` | Crear viaje | Si |
| GET | `/api/trips/:id` | Viaje con itinerario y gastos | Si |
| PATCH | `/api/trips/:id` | Editar viaje | Si |
| DELETE | `/api/trips/:id` | Borrar viaje | Si |
| GET/POST | `/api/trips/:tripId/itinerary` | Itinerario | Si |
| PATCH/DELETE | `/api/trips/:tripId/itinerary/:id` | Editar/borrar item | Si |
| GET/POST | `/api/trips/:tripId/expenses` | Gastos | Si |
| GET | `/api/trips/:tripId/expenses/summary` | Total por moneda | Si |
| PATCH/DELETE | `/api/trips/:tripId/expenses/:id` | Editar/borrar gasto | Si |

Cada usuario solo puede ver y modificar sus propios viajes.

## Deploy

Lo subo en Render con el `render.yaml` de la raiz. `DATABASE_URL` (Neon) y `CORS_ORIGIN` (url de Vercel) se cargan a mano en Render.
