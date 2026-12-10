// FuncionRepository: Repositorio JPA: acceso a SQLite
package CinePlus.demo.repository;

import CinePlus.demo.model.Funcion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FuncionRepository extends JpaRepository<Funcion, Long> {

    List<Funcion> findAllByOrderByFechaHora();

    List<Funcion> findByPeliculaIdOrderByFechaHora(Integer peliculaId);

    boolean existsByPeliculaId(Integer peliculaId);
}
