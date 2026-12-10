// FuncionService: Servicio: lógica de negocio
package CinePlus.demo.services;

import CinePlus.demo.exception.ConflictoException;
import CinePlus.demo.exception.RecursoNoEncontradoException;
import CinePlus.demo.exception.ValidacionException;
import CinePlus.demo.model.Entrada;
import CinePlus.demo.model.Funcion;
import CinePlus.demo.repository.EntradaRepository;
import CinePlus.demo.repository.FuncionRepository;
import CinePlus.demo.repository.PeliculaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class FuncionService {

    @Autowired
    private FuncionRepository funcionRepository;

    @Autowired
    private PeliculaRepository peliculaRepository;

    @Autowired
    private EntradaRepository entradaRepository;

    // Método listar
    public List<Funcion> listar(Integer peliculaId) {
        if (peliculaId == null) {
            return funcionRepository.findAllByOrderByFechaHora();
        }
        return funcionRepository.findByPeliculaIdOrderByFechaHora(peliculaId);
    }

    // Método buscar
    public Funcion buscar(Long id) {
        return funcionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Función no encontrada con id: " + id));
    }

    // Método crear
    public Funcion crear(Funcion f) {
        f.setId(null);
        validar(f);
        return funcionRepository.save(f);
    }

    // Método actualizar
    public Funcion actualizar(Long id, Funcion f) {
        Funcion actual = buscar(id);
        f.setId(id);
        validar(f);
        int capacidad = f.getCapacidad();
        long maxOcupado = entradaRepository.findByFuncionId(id).stream()
                .map(Entrada::getAsiento).filter(Objects::nonNull).mapToInt(Integer::intValue).max().orElse(0);
        if (capacidad < maxOcupado) {
            throw new ConflictoException("No puedes reducir la capacidad a " + capacidad
                    + " porque ya hay asientos vendidos hasta el " + maxOcupado);
        }
        if (!actual.getPeliculaId().equals(f.getPeliculaId()) && entradaRepository.existsByFuncionId(id)) {
            throw new ConflictoException("No puedes cambiar la película de una función que ya tiene entradas vendidas");
        }
        return funcionRepository.save(f);
    }

    // Método eliminar
    public void eliminar(Long id) {
        buscar(id);
        if (entradaRepository.existsByFuncionId(id)) {
            throw new ConflictoException("No se puede eliminar la función porque ya tiene entradas vendidas");
        }
        funcionRepository.deleteById(id);
    }

    /** Mapa de asientos de una función: capacidad, asientos ocupados y cuántos quedan libres. */
    // Método asientos
    public Map<String, Object> asientos(Long id) {
        Funcion f = buscar(id);
        int capacidad = f.getCapacidad() == null ? Funcion.CAPACIDAD_POR_DEFECTO : f.getCapacidad();
        List<Integer> ocupados = entradaRepository.findByFuncionId(id).stream()
                .map(Entrada::getAsiento).filter(Objects::nonNull).sorted().toList();
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("funcionId", id);
        res.put("capacidad", capacidad);
        res.put("ocupados", ocupados);
        res.put("disponibles", capacidad - ocupados.size());
        return res;
    }

    private void validar(Funcion f) {
        if (f.getPeliculaId() == null || !peliculaRepository.existsById(f.getPeliculaId())) {
            throw new ValidacionException("La película indicada no existe");
        }
        if (f.getSala() == null || f.getSala().isBlank()) {
            throw new ValidacionException("La sala es obligatoria");
        }
        if (f.getFechaHora() == null) {
            throw new ValidacionException("La fecha y hora son obligatorias (formato 2026-11-20T19:30)");
        }
        try {
            f.setFechaHora(LocalDateTime.parse(f.getFechaHora()).truncatedTo(ChronoUnit.MINUTES).toString());
        } catch (DateTimeParseException e) {
            throw new ValidacionException("La fecha y hora deben tener el formato 2026-11-20T19:30");
        }
        if (f.getPrecio() < 0) {
            throw new ValidacionException("El precio no puede ser negativo");
        }
        if (f.getCapacidad() == null) {
            f.setCapacidad(Funcion.CAPACIDAD_POR_DEFECTO);
        }
        if (f.getCapacidad() <= 0 || f.getCapacidad() > 300) {
            throw new ValidacionException("La capacidad debe estar entre 1 y 300 asientos");
        }
        f.setSala(f.getSala().trim());
    }
}
