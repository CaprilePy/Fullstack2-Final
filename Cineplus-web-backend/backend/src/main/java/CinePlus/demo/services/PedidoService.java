// PedidoService: Servicio: lógica de negocio
package CinePlus.demo.services;

import CinePlus.demo.exception.ConflictoException;
import CinePlus.demo.exception.RecursoNoEncontradoException;
import CinePlus.demo.exception.ValidacionException;
import CinePlus.demo.model.Pedido;
import CinePlus.demo.model.PedidoItem;
import CinePlus.demo.model.Producto;
import CinePlus.demo.repository.PedidoItemRepository;
import CinePlus.demo.repository.PedidoRepository;
import CinePlus.demo.repository.ProductoRepository;
import CinePlus.demo.security.AuthContext;
import CinePlus.demo.security.AuthUser;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Checkout: valida el carrito, calcula el total con los precios de la base (nunca con los del cliente),
 * simula la pasarela de pago y, si el pago se aprueba, descuenta el stock.
 */
@Service
public class PedidoService {

    private static final int MAX_UNIDADES_POR_PRODUCTO = 20;
    private static final String REGION_POR_DEFECTO = "Región Metropolitana de Santiago";

    // ---- Formato de entrada y salida (coincide con lo que envía y espera el frontend) ----

    public record ItemRequest(Long productoId, Integer cantidad) {
    }

    public record PedidoRequest(String nombre, String apellido, String correo, String calle, String depto,
                                String region, String comuna, List<ItemRequest> items) {
    }

    public record ItemResponse(Long productoId, String titulo, double precioUnitario, int cantidad, double subtotal) {
    }

    public record PedidoResponse(Long id, String numero, String estado, double total, String fecha,
                                 String nombre, String apellido, String correo, String calle, String depto,
                                 String region, String comuna, List<ItemResponse> items) {
    }

    /** Un producto del carrito ya validado contra la base. */
    private record Linea(Producto producto, int cantidad) {
    }

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private PedidoItemRepository itemRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    /** Probabilidad (0 a 1) de que la pasarela simulada apruebe el pago. 1.0 = siempre aprueba, 0 = siempre rechaza. */
    @Value("${cineplus.pago.tasa-exito:0.8}")
    private double tasaExito;

    // synchronized + transacción propia: la transacción termina antes de soltar el candado,
    // así dos compras simultáneas no pueden llevarse el mismo stock.
    public synchronized PedidoResponse crear(PedidoRequest r) {
        if (r == null) {
            throw new ValidacionException("Faltan los datos del pedido");
        }
        String nombre = texto(r.nombre(), "El nombre", 100, true);
        String apellido = texto(r.apellido(), "Los apellidos", 100, true);
        String correo = texto(r.correo(), "El correo", 150, true).toLowerCase();
        if (!correo.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new ValidacionException("El correo no es válido");
        }
        String calle = texto(r.calle(), "La calle", 200, true);
        String depto = texto(r.depto(), "El depto", 50, false);
        String region = texto(r.region(), "La región", 100, false);
        String comuna = texto(r.comuna(), "La comuna", 100, true);
        Map<Long, Integer> cantidades = agruparItems(r.items());

        Pedido base = new Pedido();
        base.setNombre(nombre);
        base.setApellido(apellido);
        base.setCorreo(correo);
        base.setCalle(calle);
        base.setDepto(depto);
        base.setRegion(region == null ? REGION_POR_DEFECTO : region);
        base.setComuna(comuna);
        AuthUser sesion = AuthContext.actual();
        base.setUsuarioId(sesion == null ? null : sesion.id());

        return new TransactionTemplate(transactionManager).execute(status -> procesar(base, cantidades));
    }

    // Método listar
    public List<PedidoResponse> listar() {
        AuthContext.exigirAdmin();
        List<Pedido> pedidos = pedidoRepository.findAllByOrderByIdDesc();
        if (pedidos.isEmpty()) {
            return List.of();
        }
        List<Long> ids = pedidos.stream().map(Pedido::getId).toList();
        Map<Long, List<PedidoItem>> itemsPorPedido = new HashMap<>();
        for (PedidoItem it : itemRepository.findByPedidoIdIn(ids)) {
            itemsPorPedido.computeIfAbsent(it.getPedidoId(), k -> new ArrayList<>()).add(it);
        }
        List<PedidoResponse> respuesta = new ArrayList<>();
        for (Pedido p : pedidos) {
            respuesta.add(respuesta(p, itemsPorPedido.getOrDefault(p.getId(), List.of())));
        }
        return respuesta;
    }

    // Método buscar
    public PedidoResponse buscar(Long id) {
        AuthContext.exigirAdmin();
        Pedido p = pedidoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido no encontrado con id: " + id));
        return respuesta(p, itemRepository.findByPedidoId(id));
    }

    // ---- Interno ----

    private PedidoResponse procesar(Pedido pedido, Map<Long, Integer> cantidades) {
        // 1) Todo producto debe existir y tener stock suficiente; el total sale de los precios de la base
        List<Linea> lineas = new ArrayList<>();
        double total = 0;
        for (Map.Entry<Long, Integer> e : cantidades.entrySet()) {
            Long productoId = e.getKey();
            int cantidad = e.getValue();
            Producto p = productoRepository.findById(productoId)
                    .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado con id: " + productoId));
            if (p.getStock() < cantidad) {
                String disponible = p.getStock() <= 0 ? "agotado" : "disponibles: " + p.getStock();
                throw new ConflictoException("Stock insuficiente para \"" + p.getTitle() + "\" (" + disponible + ")");
            }
            lineas.add(new Linea(p, cantidad));
            total += p.getPrice() * cantidad;
        }

        // 2) Pasarela de pago simulada
        boolean aprobado = ThreadLocalRandom.current().nextDouble() < tasaExito;
        pedido.setTotal(total);
        pedido.setEstado(aprobado ? Pedido.PAGADO : Pedido.RECHAZADO);
        pedido.setFecha(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS).toString());

        // 3) Guardar el pedido (el número visible se arma con el id) y sus líneas
        Pedido guardado = pedidoRepository.save(pedido);
        guardado.setNumero(LocalDate.now().getYear() + String.format("%04d", guardado.getId()));
        guardado = pedidoRepository.save(guardado);

        List<PedidoItem> items = new ArrayList<>();
        for (Linea l : lineas) {
            Producto p = l.producto();
            PedidoItem item = new PedidoItem();
            item.setPedidoId(guardado.getId());
            item.setProductoId(p.getId());
            item.setTitulo(p.getTitle());
            item.setPrecioUnitario(p.getPrice());
            item.setCantidad(l.cantidad());
            items.add(itemRepository.save(item));

            // 4) Solo un pago aprobado descuenta stock
            if (aprobado) {
                p.setStock(p.getStock() - l.cantidad());
                productoRepository.save(p);
            }
        }
        return respuesta(guardado, items);
    }

    /** Junta las líneas repetidas del carrito y valida ids y cantidades. */
    private Map<Long, Integer> agruparItems(List<ItemRequest> items) {
        if (items == null || items.isEmpty()) {
            throw new ValidacionException("El carrito está vacío");
        }
        Map<Long, Integer> cantidades = new LinkedHashMap<>();
        for (ItemRequest it : items) {
            if (it == null || it.productoId() == null) {
                throw new ValidacionException("Cada producto del carrito debe indicar productoId");
            }
            if (it.cantidad() == null || it.cantidad() < 1) {
                throw new ValidacionException("La cantidad de cada producto debe ser al menos 1");
            }
            cantidades.merge(it.productoId(), it.cantidad(), Integer::sum);
        }
        for (Map.Entry<Long, Integer> e : cantidades.entrySet()) {
            if (e.getValue() > MAX_UNIDADES_POR_PRODUCTO) {
                throw new ValidacionException("Máximo " + MAX_UNIDADES_POR_PRODUCTO + " unidades por producto");
            }
        }
        return cantidades;
    }

    /** Recorta espacios y valida largo; devuelve null si el campo es opcional y viene vacío. */
    private String texto(String valor, String campo, int max, boolean obligatorio) {
        String limpio = valor == null ? "" : valor.trim();
        if (limpio.isEmpty()) {
            if (obligatorio) {
                throw new ValidacionException(campo + " es obligatorio");
            }
            return null;
        }
        if (limpio.length() > max) {
            throw new ValidacionException(campo + " no puede superar los " + max + " caracteres");
        }
        return limpio;
    }

    private PedidoResponse respuesta(Pedido p, List<PedidoItem> items) {
        List<ItemResponse> lineas = items.stream()
                .map(i -> new ItemResponse(i.getProductoId(), i.getTitulo(), i.getPrecioUnitario(),
                        i.getCantidad(), i.getPrecioUnitario() * i.getCantidad()))
                .toList();
        return new PedidoResponse(p.getId(), p.getNumero(), p.getEstado(), p.getTotal(), p.getFecha(),
                p.getNombre(), p.getApellido(), p.getCorreo(), p.getCalle(), p.getDepto(),
                p.getRegion(), p.getComuna(), lineas);
    }
}
