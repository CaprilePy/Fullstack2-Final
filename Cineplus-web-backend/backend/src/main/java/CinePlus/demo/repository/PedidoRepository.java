// PedidoRepository: Repositorio JPA: acceso a SQLite
package CinePlus.demo.repository;

import CinePlus.demo.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findAllByOrderByIdDesc();
}
