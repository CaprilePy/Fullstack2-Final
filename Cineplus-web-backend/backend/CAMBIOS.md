# Cambios al backend de CinePlus

Extrae este zip dentro de `CineplusV3/demo/` (reemplaza los archivos existentes de `src/main/java`).
No se tocó el `pom.xml` ni `application.properties`. Los endpoints que ya tenías siguen funcionando.

## Endpoints nuevos
- `GET/POST /api/usuarios`, `GET/PUT/DELETE /api/usuarios/{id}`
- `POST /api/usuarios/registro`  {nombre, email, password}
- `POST /api/usuarios/login`     {email, password}
- `GET/POST /api/funciones` (`?peliculaId=`), `GET/PUT/DELETE /api/funciones/{id}`
- `GET /api/funciones/{id}/asientos`  -> {capacidad, ocupados, disponibles}
- `GET/PUT /api/peliculas/{id}`

## Campos nuevos
- Pelicula: sinopsis, duracionMin, clasificacion, posterUrl
- Entrada: funcionId, asiento (opcionales)
- Funcion: peliculaId, sala, fechaHora (2026-11-20T19:30), precio, capacidad

## Reglas
- Errores en JSON: {status, error, mensaje} con 400 / 401 / 404 / 409
- Entrada: valida usuario y película, y no deja vender dos veces el mismo asiento de una función
- No se borra una película con funciones, una función con entradas ni un usuario con entradas
- CORS habilitado para /api/**

## Datos de prueba (solo si las tablas están vacías)
- admin@cineplus.cl / admin123   - cliente@cineplus.cl / cliente123
- 6 películas y 3 funciones por película desde hoy

## Autenticación (nueva)
- `POST /api/usuarios/login` y `/registro` responden `{ "token": "...", "usuario": {...} }`.
- Las demás peticiones protegidas llevan la cabecera `Authorization: Bearer <token>`. El token dura 12 horas.
- Sin dependencias nuevas: token firmado con HMAC-SHA256. Código en `CinePlus.demo.security`.
- Opcional en `application.properties`:
  `cineplus.auth.secret=una-clave-larga-y-secreta`  (si falta, se genera una al azar y los tokens
  se invalidan cada vez que reinicias el servidor)  y  `cineplus.auth.ttl-horas=12`.

### Quién puede qué
| Ruta | Acceso |
|---|---|
| GET peliculas, funciones, asientos | público |
| registro, login | público |
| POST/PUT/DELETE peliculas y funciones | solo ADMIN |
| GET /api/usuarios (lista), DELETE usuario | solo ADMIN |
| GET/PUT /api/usuarios/{id} | el propio usuario o ADMIN |
| Comprar, ver, editar, borrar entradas | solo las propias (ADMIN: todas) |
| Listar todas las entradas, por película o por precio | solo ADMIN |
| Cualquier otra ruta de /api no listada | solo ADMIN |

Errores: 401 sin token o token inválido, 403 sin permiso.


---

# Compatibilidad con el frontend React (tienda CinePlus)

El frontend (`cineplus-react`) es una tienda: productos (Combos / Entradas / Merch), carrito, checkout,
pantalla de pago y panel admin. Para que funcione con este backend se agregó:

## Endpoints nuevos
| Método y ruta | Acceso | Para qué |
|---|---|---|
| `GET /api/productos` (`?category=Combos`) | público | catálogo (Home) |
| `GET /api/productos/criticos` | público | productos con stock <= 5 |
| `GET /api/productos/{id}` | público | un producto |
| `POST /api/productos` | ADMIN | crear producto |
| `PUT /api/productos/{id}` | ADMIN | editar precio, stock, etc. |
| `DELETE /api/productos/{id}` | ADMIN | eliminar |
| `POST /api/pedidos` | público (compra como invitado) | checkout |
| `GET /api/pedidos`, `GET /api/pedidos/{id}` | ADMIN | ver pedidos |

## Formato de producto (igual al del frontend)
`{ id, title, price, category, image, stock }`. Las imágenes son rutas del frontend (`/img/comboduo.jpg`).
Validaciones: título obligatorio, precio > 0, stock >= 0.

## Checkout: `POST /api/pedidos`
Cuerpo: `{ nombre, apellido, correo, calle, depto, region, comuna, items: [{ productoId, cantidad }] }`

- El total se calcula en el servidor con los precios de la base (el cliente no lo decide).
- Si falta stock responde 409 con el mensaje, y no se registra nada.
- La pasarela de pago es simulada y vive ahora en el backend (80% aprueba, configurable con
  `cineplus.pago.tasa-exito` en `application.properties`; `1.0` = siempre aprueba, útil para probar).
- Respuesta 201 con `estado` = `PAGADO` o `RECHAZADO` y `numero` (ej. `20260007`).
  Solo un pago aprobado descuenta el stock. Un pago rechazado queda guardado como pedido RECHAZADO.
- Si la petición trae un token válido, el pedido queda asociado a ese usuario (`usuarioId`).

## Datos de prueba
Si la tabla `productos` está vacía se cargan 7 productos (uno con stock crítico). No se tocan datos existentes.

## Archivos nuevos o modificados
Nuevos: `model/Producto`, `model/Pedido`, `model/PedidoItem`, `repository/Producto|Pedido|PedidoItem Repository`,
`services/ProductoService`, `services/PedidoService`, `controller/ProductoController`, `controller/PedidoController`.
Modificados: `security/AuthInterceptor` (reglas de acceso), `config/DataLoader` (productos de prueba),
`application.properties` (tasa de éxito del pago).
Las tablas `productos`, `pedidos` y `pedido_items` se crean solas al arrancar (`ddl-auto=update`).
