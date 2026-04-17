# Manual de Usuario — Ecommerce

Guía completa para navegar la tienda como cliente y gestionarla como administrador.

Servidor local: **http://localhost:3000**

---

## 1. Cuentas demo cargadas

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | admin@test.com | admin123 |
| Cliente | client@test.com | client123 |

También podés registrarte desde cero en `/register`.

---

## 2. Navegación general

### Barra superior (Navbar)
- **Logo** → vuelve al inicio.
- **Productos** → catálogo completo con filtros.
- **Categorías** → grid de categorías.
- **Ofertas** → productos con `comparePrice` (descuento).
- **Buscador** (icono lupa) → búsqueda con sugerencias en vivo.
- **Tema** (sol/luna) → alterna modo claro/oscuro.
- **Corazón** → favoritos (solo logueado).
- **Carrito** → abre el drawer lateral.
- **Usuario** → login / mi cuenta / pedidos / favoritos / logout.
- **Menú mobile** (hamburguesa en móvil) → mismas opciones en drawer.

### Footer
- Links a tienda, cuenta, soporte.
- Newsletter (ingresa email y te suscribís).
- Redes sociales.

---

## 3. Comprar como cliente

### 3.1 Explorar productos

**Ruta:** `/productos`

- **Filtros** (sidebar, en móvil se abren con botón "Filtros"):
  - Categoría
  - Rango de precio (min/max)
  - Marca
  - Calificación mínima
  - Tags
- **Ordenar:** más nuevos, precio ascendente/descendente, más vendidos, mejor calificados, A-Z.
- **Paginación** al pie.

### 3.2 Ficha de producto

**Ruta:** `/productos/:slug`

- **Galería de imágenes** con miniaturas y navegación prev/next.
- **Variantes** (color/talle/etc.) — se selecciona antes de agregar al carrito.
- **Cantidad** con stepper (+/-).
- **Stock** visible: "En stock" / "Últimas unidades" / "Sin stock".
- **Botones:**
  - **Agregar al carrito** → agrega la variante y cantidad seleccionada.
  - **Pagar con QR** → abre modal con QR escaneable (pago directo del producto).
  - **Corazón** → toggle favorito.
  - **Compartir** → copia link.
- **Precio** muestra `comparePrice` tachado y `%` de descuento si aplica.
- **Tabs:**
  - Descripción
  - Reseñas (podés dejar una si compraste)
- **Productos relacionados** al pie.

### 3.3 Carrito

**Ruta:** `/carrito` o drawer lateral (icono carrito).

- Lista de items con imagen, nombre, variante, precio unitario, subtotal.
- **+/-** para cambiar cantidad (respeta stock).
- **Eliminar** item.
- **Cupón:** ingresá código → valida con backend → muestra descuento.
- **Resumen:**
  - Subtotal
  - Descuento (si hay cupón)
  - Envío (gratis si supera umbral)
  - Total
- **Botón "Finalizar compra"** → va a checkout.

> El carrito funciona **sin estar logueado** (se guarda en el navegador). Al loguearte, se sincroniza con tu cuenta.

### 3.4 Checkout

**Ruta:** `/checkout` (requiere login)

Flujo de 3 pasos:

1. **Dirección**
   - Elegís dirección guardada o creás una nueva (nombre, calle, ciudad, provincia, CP, teléfono).
   - Podés marcarla como predeterminada.
2. **Método de pago**
   - Stripe (tarjeta)
   - MercadoPago
   - QR
   - Transferencia
3. **Confirmación**
   - Revisa pedido, aplica cupón, agrega notas.
   - **"Confirmar pedido"** → crea la orden y redirige a `/orders/:id`.

### 3.5 Mis pedidos

**Ruta:** `/cuenta/pedidos`

- Listado con número, fecha, estado (Pendiente/Confirmado/Preparación/Enviado/Entregado/Cancelado/Reembolsado), estado de pago, total.
- Click en un pedido → detalle.

### 3.6 Detalle de pedido

**Ruta:** `/orders/:id`

- Productos con cantidades y precios.
- Dirección de envío.
- Método de pago y tracking code (si ya se envió).
- Totales (subtotal, descuento, envío, total).
- **Si pago está pendiente** → se muestra **botón "Pagar con QR"** que abre el QR + polling automático cada 3 s para detectar el pago.
- **Si está en PENDING o CONFIRMED** → botón "Cancelar pedido".

### 3.7 Mi cuenta

**Ruta:** `/cuenta`

- **Datos personales:** nombre, teléfono, avatar (URL). Email no editable.
- **Mis direcciones:** agregar, editar, eliminar, marcar predeterminada.

### 3.8 Favoritos

**Ruta:** `/cuenta/favoritos`

- Grilla con productos marcados con corazón.
- Click → ficha del producto.

### 3.9 Registro / Login / Reset

- `/login` — email + contraseña. Muestra cuentas demo al costado.
- `/register` — nombre, email, teléfono opcional, contraseña (8+ con mayúscula, minúscula y número) + confirmar.
- `/forgot-password` — ingresás email → te llega link (requiere SMTP configurado).
- `/reset-password?token=...` — formulario de nueva contraseña.

---

## 4. Panel de administración

**Ruta:** `/admin` (solo rol ADMIN).

Barra lateral con: Dashboard, Productos, Categorías, Pedidos, Usuarios, Cupones, Banners.

### 4.1 Dashboard

**Ruta:** `/admin`

- **KPIs:** ingresos totales, pedidos, productos, usuarios. Con subtextos de "hoy" y ticket promedio.
- **Gráfico de ventas por mes** (LineChart: ingresos + pedidos).
- **Pedidos por estado** (BarChart).
- **Top productos** (ranking).
- **Últimos pedidos**.

### 4.2 Productos

**Ruta:** `/admin/productos`

- Tabla con imagen, nombre, categoría, precio, stock, estado.
- Buscar por nombre.
- **Nuevo producto** (botón arriba):
  - Nombre, slug, descripción.
  - Precio + precio comparación.
  - Stock, SKU, marca.
  - Categoría, estado (ACTIVE/DRAFT/ARCHIVED).
  - Imágenes (URLs separadas por coma).
  - Tags (separados por coma).
  - Destacado (checkbox).
- **Editar** (ícono lápiz) → mismo formulario pre-cargado.
- **Eliminar** (ícono basura) → confirmación.

### 4.3 Categorías

**Ruta:** `/admin/categorias`

- Tabla con imagen, nombre, slug, padre, cantidad de productos, orden.
- CRUD con modal. Una categoría puede tener **categoría padre** (jerarquía).

### 4.4 Pedidos

**Ruta:** `/admin/pedidos`

- Tabla con nº, cliente, fecha, total, estado de pago, estado.
- **Filtro por estado** arriba.
- **Cambiar estado** inline con dropdown (se guarda al instante).
- **Ver detalle** (ícono ojo) → modal con cliente, dirección, productos, total.

### 4.5 Usuarios

**Ruta:** `/admin/usuarios`

- Tabla con avatar, nombre, email, rol, cantidad de pedidos y reseñas, fecha de alta.
- Buscar por nombre o email.

### 4.6 Cupones

**Ruta:** `/admin/cupones`

- Tabla con código, tipo (% o $ fijo), valor, orden mínimo, usos / máx, vencimiento, activo.
- CRUD con modal:
  - Código (mayúsculas + números + guiones, 3-20 chars).
  - Tipo: porcentaje o monto fijo.
  - Valor.
  - Orden mínimo (opcional).
  - Usos máximos (opcional).
  - Vencimiento (fecha).
  - Activo.

### 4.7 Banners

**Ruta:** `/admin/banners`

- Grid de banners con preview visual.
- CRUD:
  - Imagen (URL).
  - Link al que redirige.
  - Título + subtítulo.
  - Posición (orden).
  - Activo.

---

## 5. Características transversales

### 5.1 Dark mode
Click en ícono sol/luna (navbar). Persiste en el navegador.

### 5.2 Mobile
Todo responsive. En móvil: menú hamburguesa, filtros en drawer, cards optimizadas.

### 5.3 PWA
La app es instalable (icono en barra del navegador → "Instalar app").

### 5.4 Notificaciones
Cada acción importante (agregar al carrito, crear pedido, error, login) dispara un toast en la esquina.

### 5.5 Validación
Todos los formularios validan en tiempo real (Zod). Errores se muestran bajo cada campo.

---

## 6. Flujo típico de prueba recomendado

1. Abrir http://localhost:3000 (entrás como invitado).
2. Explorar `/productos`, agregar 2 productos al carrito.
3. Click en carrito → ingresá cupón `BIENVENIDO10` (si existe en el seed) o cualquiera creado.
4. Login con `client@test.com` / `client123`.
5. Ir a `/checkout` → crear dirección → elegir "QR" → confirmar.
6. Quedás en `/orders/:id` con QR activo.
7. Logout, login como `admin@test.com` / `admin123`.
8. Ir a `/admin` → ver el pedido aparecer en dashboard.
9. Ir a `/admin/pedidos` → cambiar estado a "Confirmado".
10. Cliente recarga `/orders/:id` → ve el estado actualizado.

---

## 7. Solución de problemas frecuentes

| Síntoma | Causa / Solución |
| --- | --- |
| Login falla con "credenciales inválidas" | Verificá email exacto + contraseña. Re-correr `npm run prisma:seed` en `backend/`. |
| "No se puede conectar al servidor" | Backend caído. En `backend/` correr `npm run dev`. Tiene que decir "Servidor escuchando en :4000". |
| CORS error en consola | `FRONTEND_URL` en `backend/.env` debe ser `http://localhost:3000`. Reiniciar backend. |
| Carrito no persiste | Cookies/localStorage bloqueado en el navegador. |
| Emails no llegan | `SMTP_*` no configurado en `backend/.env`. No es bloqueante para el resto. |
| QR no abre pago real | Requiere `MERCADOPAGO_ACCESS_TOKEN`. Sin token, genera un QR mock. |
| Admin no accede a `/admin` | Tu usuario no es ADMIN. Usá `admin@test.com` o actualizá el rol en DB. |

---

## 8. Atajos útiles

- `/productos?search=remera` — búsqueda directa por URL.
- `/productos?category=ropa` — filtro por categoría.
- `/productos?featured=true` — solo destacados.
- `/productos?minPrice=1000&maxPrice=5000` — rango de precios.

---

Cualquier cambio en `backend/.env` requiere **reiniciar el backend** (`Ctrl+C` en la terminal y `npm run dev` de nuevo). Cambios en código frontend se recargan solos (HMR de Vite).
