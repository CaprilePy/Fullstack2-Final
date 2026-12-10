// EntradaService: Servicio: lógica de negocio
package CinePlus.demo.services;

import CinePlus.demo.exception.ConflictoException;
import CinePlus.demo.exception.RecursoNoEncontradoException;
import CinePlus.demo.exception.ValidacionException;
import CinePlus.demo.model.Entrada;
import CinePlus.demo.model.Funcion;
import CinePlus.demo.repository.EntradaRepository;
import CinePlus.demo.repository.FuncionRepository;
import CinePlus.demo.repository.PeliculaRepository;
import CinePlus.demo.repository.UsuarioRepository;
import CinePlus.demo.security.AuthContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class EntradaService {

    @Autowired
    private EntradaRepository entradaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PeliculaRepository peliculaRepository;

    @Autowired
    private FuncionRepository funcionRepository;

    // Método findAll
    public List<Entrada> findAll() {
        AuthContext.exigirAdmin();
        return entradaRepository.findAll();
    }

    // Método findById
    public Entrada findById(Long id) {
        Entrada e = cargar(id);
        AuthContext.exigirPropietario(e.getUsuarioId());
        return e;
    }

    private Entrada cargar(Long id) {
        return Objects.requireNonNull(entradaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Entrada no encontrada con id: " + id)));
    }

    // synchronized: evita que dos compras simultáneas se lleven el mismo asiento
    public synchronized Entrada save(Entrada entrada) {
        if (entrada.getUsuarioId() == null) {
            throw new ValidacionException("usuarioId es obligatorio");
        }
        AuthContext.exigirPropietario(entrada.getUsuarioId());
        if (entrada.getId() != null) { // edición: la entrada debe existir y ser del mismo usuario
            AuthContext.exigirPropietario(cargar(entrada.getId()).getUsuarioId());
        }
        validar(entrada);
        return entradaRepository.save(entrada);
    }

    // Método deleteById
    public void deleteById(Long id) {
        findById(id); // 404 si no existe, 403 si no es tuya
        entradaRepository.deleteById(id);
    }

    // Método 1: entradas de un usuario específico
    public List<Entrada> findByUsuarioId(Long usuarioId) {
        AuthContext.exigirPropietario(usuarioId);
        return entradaRepository.findByUsuarioId(usuarioId);
    }

    // Método 2: entradas de una película específica
    public List<Entrada> findByPeliculaId(Long peliculaId) {
        AuthContext.exigirAdmin();
        return entradaRepository.findByPeliculaId(peliculaId);
    }

    // Método 3: entradas de un usuario en una película específica
    public List<Entrada> findByUsuarioIdAndPeliculaId(Long usuarioId, Long peliculaId) {
        AuthContext.exigirPropietario(usuarioId);
        return entradaRepository.findByUsuarioIdAndPeliculaId(usuarioId, peliculaId);
    }

    // Método 4: entradas con precio menor o igual a un valor
    public List<Entrada> findByPrecioLessThanEqual(double precio) {
        AuthContext.exigirAdmin();
        return entradaRepository.findByPrecioLessThanEqual(precio);
    }

    // Método 5: total de entradas de un usuario
    public long countByUsuarioId(Long usuarioId) {
        AuthContext.exigirPropietario(usuarioId);
        return entradaRepository.countByUsuarioId(usuarioId);
    }

    private void validar(Entrada e) {
        if (e.getUsuarioId() == null) {
            throw new ValidacionException("usuarioId es obligatorio");
        }
        if (e.getPeliculaId() == null) {
            throw new ValidacionException("peliculaId es obligatorio");
        }
        if (e.getPrecio() < 0) {
            throw new ValidacionException("El precio no puede ser negativo");
        }
        if (!usuarioRepository.existsById(e.getUsuarioId())) {
            throw new RecursoNoEncontradoException("Usuario no encontrado con id: " + e.getUsuarioId());
        }
        if (!peliculaRepository.existsById(e.getPeliculaId().intValue())) {
            throw new RecursoNoEncontradoException("Película no encontrada con id: " + e.getPeliculaId());
        }
        if (e.getFuncionId() == null) {
            if (e.getAsiento() != null) {
                throw new ValidacionException("Para reservar un asiento debes indicar funcionId");
            }
            return;
        }
        Funcion f = funcionRepository.findById(e.getFuncionId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Función no encontrada con id: " + e.getFuncionId()));
        if (f.getPeliculaId().longValue() != e.getPeliculaId().longValue()) {
            throw new ValidacionException("La función no corresponde a esa película");
        }
        if (e.getAsiento() == null) {
            throw new ValidacionException("Debes elegir un asiento");
        }
        int capacidad = f.getCapacidad() == null ? Funcion.CAPACIDAD_POR_DEFECTO : f.getCapacidad();
        if (e.getAsiento() < 1 || e.getAsiento() > capacidad) {
            throw new ValidacionException("El asiento debe estar entre 1 y " + capacidad);
        }
        Optional<Entrada> ocupado = entradaRepository.findByFuncionIdAndAsiento(e.getFuncionId(), e.getAsiento());
        if (ocupado.isPresent() && !ocupado.get().getId().equals(e.getId())) {
            throw new ConflictoException("El asiento " + e.getAsiento() + " ya está ocupado en esa función");
        }
    }
}
