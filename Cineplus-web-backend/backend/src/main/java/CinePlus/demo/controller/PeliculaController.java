// PeliculaController: Controlador REST: recibe peticiones HTTP
package CinePlus.demo.controller;

import CinePlus.demo.services.PeliculaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import CinePlus.demo.model.Pelicula;

import java.util.List;

@RestController
@RequestMapping("/api/peliculas")
@CrossOrigin(origins = "*")
public class PeliculaController {

    @Autowired
    private PeliculaService service;

    // Endpoint GET
    @GetMapping
    public List<Pelicula> getAll() {
        return service.listarTodo();
    }

    // Endpoint GET
    @GetMapping("/{id}")
    public Pelicula getById(@PathVariable Integer id) {
        return service.buscar(id);
    }

    // Endpoint POST
    @PostMapping
    public Pelicula create(@RequestBody Pelicula p) {
        return service.crear(p);
    }

    // Endpoint PUT
    @PutMapping("/{id}")
    public Pelicula update(@PathVariable Integer id, @RequestBody Pelicula p) {
        return service.actualizar(id, p);
    }

    // Endpoint DELETE
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        service.eliminar(id);
    }
}
