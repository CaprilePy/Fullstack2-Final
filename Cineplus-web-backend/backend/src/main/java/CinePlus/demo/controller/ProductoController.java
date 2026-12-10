// ProductoController: Controlador REST: recibe peticiones HTTP
package CinePlus.demo.controller;

import CinePlus.demo.model.Producto;
import CinePlus.demo.services.ProductoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    @Autowired
    private ProductoService service;

    // GET /api/productos                    -> todos
    // GET /api/productos?category=Combos    -> solo una categoría
    @GetMapping
    public List<Producto> listar(@RequestParam(required = false) String category) {
        return service.listar(category);
    }

    // GET /api/productos/criticos -> stock <= 5
    @GetMapping("/criticos")
    public List<Producto> criticos() {
        return service.criticos();
    }

    // Endpoint GET
    @GetMapping("/{id}")
    public Producto getById(@PathVariable Long id) {
        return service.buscar(id);
    }

    // Endpoint POST
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Producto crear(@RequestBody Producto p) {
        return service.crear(p);
    }

    // Endpoint PUT
    @PutMapping("/{id}")
    public Producto actualizar(@PathVariable Long id, @RequestBody Producto p) {
        return service.actualizar(id, p);
    }

    // Endpoint DELETE
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
