# Ecommerce

Full-stack ecommerce production-ready con backend Node/Express/Prisma + frontend React/Vite/Tailwind. Soporta pagos (Stripe, MercadoPago, QR), cupones, reseñas, wishlist, dashboard admin, PWA, dark mode.

## Stack

**Backend:** Node.js · Express · TypeScript · Prisma · PostgreSQL · JWT · Zod · Nodemailer · Cloudinary · Stripe · MercadoPago · QRCode

**Frontend:** React 18 · Vite · TypeScript · Tailwind · Zustand · React Query · React Hook Form · Framer Motion · Recharts · qrcode.react · PWA

## Requisitos

- Node.js 20+
- pnpm / npm / yarn
- Docker + Docker Compose (PostgreSQL)

## Setup rápido

### 1. PostgreSQL con Docker

```bash
docker-compose up -d
```

Levanta PostgreSQL en `localhost:5432` y pgAdmin en `localhost:5050` (admin@admin.com / admin).

### 2. Backend

```bash
cd backend
cp .env.example .env     # editar valores (JWT, Cloudinary, Stripe, SMTP, etc.)
npm install
npm run prisma:generate
npm run prisma:migrate   # aplica migraciones
npm run prisma:seed      # pobla categorías, productos, usuarios demo
npm run dev              # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev              # http://localhost:5173
```

## Cuentas demo

Cargadas por el seed:

| Rol    | Email              | Contraseña |
| ------ | ------------------ | ---------- |
| Admin  | admin@test.com     | admin123   |
| Cliente| client@test.com    | client123  |

Admin accede al panel en `/admin`.

## Variables de entorno

### Backend `.env`

```
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://ecommerce:ecommerce@localhost:5432/ecommerce

JWT_ACCESS_SECRET=cambiar-secret-largo
JWT_REFRESH_SECRET=cambiar-secret-largo-distinto
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

CORS_ORIGIN=http://localhost:5173

# Cloudinary (imágenes)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# SMTP (emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM="Ecommerce <no-reply@ecommerce.com>"

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# MercadoPago
MP_ACCESS_TOKEN=

# Frontend URL (para links en emails y QR)
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`

```
VITE_API_URL=http://localhost:4000/api
VITE_STRIPE_PUBLIC_KEY=
VITE_MP_PUBLIC_KEY=
```

## Estructura

```
ecommerce/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # modelos (User, Product, Order, Cart...)
│   │   └── seed.ts             # datos demo
│   └── src/
│       ├── controllers/        # handlers HTTP
│       ├── services/           # lógica de negocio
│       ├── routes/             # rutas Express
│       ├── middlewares/        # auth, error, validación
│       ├── utils/              # helpers (JWT, email, cloudinary)
│       ├── app.ts              # Express setup
│       └── server.ts           # entry point
└── frontend/
    └── src/
        ├── components/         # UI, layout, auth
        ├── pages/              # públicas + admin/
        ├── hooks/              # React Query + custom hooks
        ├── stores/             # Zustand (auth, cart)
        ├── lib/                # axios, constants, utils, validators
        └── types/              # tipos alineados con Prisma
```

## Funcionalidades

**Cliente:** Home con banners y flash deals · Listado con filtros (categoría, marca, precio, rating, tags) · Detalle con galería, variantes, reseñas, QR de pago · Carrito (guest + autenticado) · Checkout multi-paso · Pedidos y tracking · Direcciones · Favoritos · Perfil.

**Admin (`/admin`):** Dashboard con KPIs y gráficos · CRUD de productos, categorías, banners y cupones · Gestión de pedidos con cambio de estado · Usuarios · Moderación de reseñas.

**Pagos:** Stripe (tarjeta) · MercadoPago (checkout pro) · QR integrado por producto y pedido pendiente · Polling de estado.

**Otras:** Dark/light mode · Mobile-first responsive · PWA instalable · Recuperación de contraseña por email · Rate limiting · JWT con refresh tokens · Validación Zod en backend y frontend.

## Scripts útiles

### Backend

```
npm run dev              # desarrollo con hot reload
npm run build            # compila a dist/
npm run start            # producción
npm run prisma:studio    # UI de Prisma en http://localhost:5555
npm run prisma:migrate   # crear/aplicar migración
npm run prisma:seed      # reset data demo
```

### Frontend

```
npm run dev              # Vite dev server
npm run build            # build producción
npm run preview          # sirve build
npm run lint             # chequeo TypeScript
```

## Deploy

- Backend: Railway / Fly.io / Render (correr `npm run build && npm start`). Configurar variables de entorno y ejecutar `prisma migrate deploy`.
- Frontend: Vercel / Netlify (build `npm run build`, output `dist/`). Apuntar `VITE_API_URL` a la URL del backend.
- DB: Neon / Supabase / Railway Postgres.

## Licencia

MIT
