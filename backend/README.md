# Maggio Kart · API (backend)

API REST del proyecto Maggio Kart (final de Plataformas de Desarrollo).
Express con arquitectura MVC, Prisma + PostgreSQL, Joi para validar, bcrypt para las contraseñas y JWT para la autenticación.

## Cómo levantarla

Requisitos: Node.js 20 o superior y Docker Desktop (o un PostgreSQL instalado).

```bash
cd backend
npm install
cp .env.example .env          # en Windows: copy .env.example .env
docker compose up -d          # levanta PostgreSQL en el puerto 5432
npx prisma migrate dev --name init   # crea las tablas
npx prisma db seed            # carga los datos iniciales
npm run dev                   # http://localhost:3000/api
```

Usuarios de prueba (los crea el seed):

| Rol      | Usuario | Contraseña |
|----------|---------|------------|
| admin    | admin   | admin123   |
| corredor | agustin | agus123    |

`CORS_ORIGINS` del `.env` tiene que incluir la dirección desde la que se abre el frontend (por defecto Live Server: `http://127.0.0.1:5500`).

## Estructura

```
src/
  server.js          configuración de Express, CORS, morgan y rutas
  routes/            endpoints de cada entidad
  controllers/       resuelven cada petición
  models/            acceso a la base con Prisma
  dtos/              esquemas de Joi
  middlewares/       authenticate, authorize, soloPropioPiloto, validate, errorHandler
  utils/             hash (bcrypt), jwt, fechas
  providers/         cliente de Prisma
prisma/
  schema.prisma      modelos: Usuario, Piloto, Metrica, Bitacora, Carrera, Clasificacion
  seed.js            datos iniciales
```

## Seguridad

- `POST /api/auth/login` devuelve un token JWT (vence a las 2 h). El resto de los endpoints piden `Authorization: Bearer <token>`.
- `authenticate` valida el token (401 si falta o es inválido).
- `authorize("admin")` corta con 403 a quien no tenga ese rol.
- `soloPropioPiloto`: el corredor solo accede a los datos de su propio piloto (403 si intenta otro). El admin accede a todos.
- Las contraseñas se guardan hasheadas con bcrypt y nunca se devuelven.

## Endpoints

| Método | Ruta | Acceso |
|--------|------|--------|
| POST | /api/auth/login | Público |
| GET | /api/auth/perfil | Logueado |
| GET | /api/usuarios | Admin |
| GET | /api/usuarios/:id | Admin |
| POST | /api/usuarios | Admin |
| PUT | /api/usuarios/:id | Admin (no puede cambiar su propio rol) |
| DELETE | /api/usuarios/:id | Admin (no puede borrarse a sí mismo) |
| GET | /api/pilotos | Admin: todos · Corredor: solo el suyo |
| GET | /api/pilotos/:id | Admin o el corredor de ese piloto |
| POST / PUT / DELETE | /api/pilotos(/:id) | Admin |
| GET | /api/pilotos/:pilotoId/metricas | Admin o el corredor de ese piloto |
| POST | /api/pilotos/:pilotoId/metricas | Admin |
| DELETE | /api/pilotos/:pilotoId/metricas/:id | Admin |
| GET / POST | /api/pilotos/:pilotoId/bitacora | Admin o el corredor de ese piloto |
| PUT / DELETE | /api/pilotos/:pilotoId/bitacora/:id | Admin o el corredor de ese piloto |
| GET | /api/campeonato/proxima-carrera | Logueado |
| GET | /api/campeonato/clasificacion | Logueado |
| GET | /api/campeonato/resumen | Admin |

Códigos de respuesta: 200, 201, 400 (datos inválidos), 401 (sin token o token vencido), 403 (sin permiso), 404 (no existe), 409 (usuario repetido), 500.

En `MaggioKart.postman_collection.json` están todas las peticiones listas para importar en Postman.
