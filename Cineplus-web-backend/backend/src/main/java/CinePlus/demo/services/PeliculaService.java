// PeliculaService: Servicio: lógica de negocio
package CinePlus.demo.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import CinePlus.demo.exception.ConflictoException;
import CinePlus.demo.exception.RecursoNoEncontradoException;
import CinePlus.demo.exception.ValidacionException;
import CinePlus.demo.model.Pelicula;
import CinePlus.demo.repository.FuncionRepository;
import CinePlus.demo.repository.PeliculaRepository;

import java.util.List;

@Service
public class PeliculaService {

    @Autowired
    private PeliculaRepository repository;

    @Autowired
    private FuncionRepository funcionRepository;

    // Método listarTodo
    public List<Pelicula> listarTodo() {
        return repository.findAll();
    }

    // Método buscar
    public Pelicula buscar(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Película no encontrada con id: " + id));
    }

    // Método guardar
    public Pelicula guardar(Pelicula p) {
        validar(p);
        return repository.save(p);
    }

    // Método crear
    public Pelicula crear(Pelicula p) {
        p.setId(null);
        return guardar(p);
    }

    // Método actualizar
    public Pelicula actualizar(Integer id, Pelicula p) {
        buscar(id);
        p.setId(id);
        return guardar(p);
    }

    // Método eliminar
    public void eliminar(Integer id) {
        buscar(id);
        if (funcionRepository.existsByPeliculaId(id)) {
            throw new ConflictoException(
                    "No se puede eliminar la película porque tiene funciones programadas. Elimina primero sus funciones.");
        }
        repository.deleteById(id);
    }

    private void validar(Pelicula p) {
        if (p.getTitulo() == null || p.getTitulo().isBlank()) {
            throw new ValidacionException("El título es obligatorio");
        }
        if (p.getGenero() == null || p.getGenero().isBlank()) {
            throw new ValidacionException("El género es obligatorio");
        }
        if (p.getDuracionMin() != null && p.getDuracionMin() <= 0) {
            throw new ValidacionException("La duración debe ser mayor a 0 minutos");
        }
        p.setTitulo(p.getTitulo().trim());
        p.setGenero(p.getGenero().trim());
    }
}
