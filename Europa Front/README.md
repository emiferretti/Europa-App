# Europa Front

Front de la app del viaje a Europa. Hecho con React + TypeScript + Vite.

Tiene login, varios viajes por usuario, itinerario, gastos y un mapa con la ruta y la ubicacion en vivo.

## Como correrlo

Primero tiene que estar levantado el back (ver `Europa Back/README.md`).

```bash
npm install
npm run dev
```

Queda en `http://localhost:5173`.

Si no configuras nada, el front busca el back en el mismo host y el puerto 8080. Asi tambien se puede abrir desde el celu con la ip de la pc.

Para apuntar a otro back, crear un `.env.local` con:

```
VITE_API_URL=https://mi-back.onrender.com/api
```

## Deploy

Lo subo en Vercel:

- Root directory: `Europa Front`
- Build: `npm run build`
- Output: `dist`
- Variable `VITE_API_URL` con la url del back en Render

El `vercel.json` redirige todas las rutas al `index.html` para que no de 404 al recargar.

## Carpetas

```
src/
  components/   componentes compartidos (layout, modal de viaje)
  features/     contextos de auth y del viaje elegido
  pages/        dashboard, itinerario, gastos, mapa y login
  services/     llamadas al back con axios
  types/        tipos de los datos
  utils/        formatos de fecha/plata y lista de ciudades
```

La carpeta `supabase/` quedo de una version anterior, ahora no se usa.
