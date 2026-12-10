# CinePlus frontend conectado al backend

Extrae este zip dentro de `cineplus-react/` (reemplaza los archivos que ya existen).

## Cómo encender los dos
1. **Backend** (carpeta `CineplusV3/demo`): `./mvnw spring-boot:run`  (queda en http://localhost:8080)
2. **Frontend** (carpeta `cineplus-react`): `npm install` y luego `npm run dev`  (queda en http://localhost:5173)

Vite reenvía todo lo que empiece con `/api` al backend (ver `vite.config.js`), así que no hay problemas de CORS.
Si el backend corre en otra dirección, copia `.env.example` como `.env` y define `VITE_API_URL`.

## Qué cambió
- La tienda ya no usa `localStorage`: el catálogo, el stock, los pedidos y el panel admin vienen del backend.
- **Home**: carga los productos desde `GET /api/productos` (con mensajes de carga y de error).
- **Checkout**: envía el carrito a `POST /api/pedidos`. El backend valida el stock, calcula el total y simula
  la pasarela de pago (80% aprueba). Según el `estado` (`PAGADO` / `RECHAZADO`) va a `/pago-exito` o `/pago-error`.
  Si falta stock, muestra el mensaje del backend. Un pago aprobado descuenta el stock.
- **Panel Admin** (`/admin`): ahora pide iniciar sesión. Usa los mismos datos de antes (total de productos,
  stock crítico, CRUD de productos) e incluye secciones de categorías, usuarios con historial por correo,
  boletas, reportes y perfil.
- **Login** (`/login`, nuevo): cuentas de prueba del backend: `admin@cineplus.cl` / `admin123`
  (también existe `cliente@cineplus.cl` / `cliente123`, que no puede entrar al panel).
  Si el token vence (12 h, o al reiniciar el backend sin `cineplus.auth.secret`) vuelve solo al login.
- **Registro** (`/registro`): crea una cuenta mediante el endpoint del backend.
- **Navegación**: páginas de detalle de producto, categorías, ofertas, Nosotros, Blog con detalle y Contacto.
- **Carrito**: no deja agregar más unidades que el stock disponible.

## Pruebas y cobertura
`npm test` ejecuta pruebas Jasmine/Karma del `productApi`, utilidades del checkout y componentes React
compilados desde JSX. `npm run test:coverage` genera reportes HTML, LCOV y un resumen en terminal
mediante `karma-coverage`. Ver [Cobertura-testing](../docs/Cobertura-testing.md).
`productService.js` se conserva por compatibilidad, pero las vistas de catálogo usan `productApi.js`.

## Archivos nuevos
`src/services/` → `api.js`, `session.js`, `authService.js`, `productApi.js`, `orderApi.js`
`src/views/Login.jsx`, `Register.jsx`, `.env.example`

## Archivos modificados
`vite.config.js`, `src/App.jsx`, `src/components/Navbar.jsx`,
`src/views/Home.jsx`, `src/views/Checkout.jsx`, `src/views/AdminDashboard.jsx`

## Documentación del proyecto
- [ERS versión 2](../docs/ERS-v2.md)
- [Plan y cobertura de pruebas](../docs/Cobertura-testing.md)
- El enlace al repositorio público queda pendiente de publicar o proporcionar.
