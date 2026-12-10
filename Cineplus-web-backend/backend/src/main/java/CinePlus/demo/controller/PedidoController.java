// PedidoController: Controlador REST: recibe peticiones HTTP
package CinePlus.demo.controller;

import CinePlus.demo.services.PedidoService;
import CinePlus.demo.services.PedidoService.PedidoRequest;
import CinePlus.demo.services.PedidoService.PedidoResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    @Autowired
    private PedidoService service;

    // Checkout. Público (compra como invitado). El campo "estado" de la respuesta dice si el pago
    // fue PAGADO o RECHAZADO; en ambos casos responde 201 porque el pedido quedó registrado.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse crear(@RequestBody PedidoRequest r) {
        return service.crear(r);
    }

    // Solo ADMIN
    @GetMapping
    public List<PedidoResponse> listar() {
        return service.listar();
    }

    // Solo ADMIN
    @GetMapping("/{id}")
    public PedidoResponse getById(@PathVariable Long id) {
        return service.buscar(id);
    }
}
