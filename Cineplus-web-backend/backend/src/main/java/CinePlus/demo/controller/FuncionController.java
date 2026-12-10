// FuncionController: Controlador REST: recibe peticiones HTTP
package CinePlus.demo.controller;

import CinePlus.demo.model.Funcion;
import CinePlus.demo.services.FuncionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/funciones")
public class FuncionController {

    @Autowired
    private FuncionService service;

    // GET /api/funciones            -> todas, ordenadas por fecha
    // GET /api/funciones?peliculaId=2 -> solo las de una película
    @GetMapping
    public List<Funcion> listar(@RequestParam(required = false) Integer peliculaId) {
        return service.listar(peliculaId);
    }

    // Endpoint GET
    @GetMapping("/{id}")
    public Funcion getById(@PathVariable Long id) {
        return service.buscar(id);
    }

    // Endpoint GET
    @GetMapping("/{id}/asientos")
    public Map<String, Object> asientos(@PathVariable Long id) {
        return service.asientos(id);
    }

    // Endpoint POST
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Funcion crear(@RequestBody Funcion f) {
        return service.crear(f);
    }

    // Endpoint PUT
    @PutMapping("/{id}")
    public Funcion actualizar(@PathVariable Long id, @RequestBody Funcion f) {
        return service.actualizar(id, f);
    }

    // Endpoint DELETE
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
