// PedidoItemRepository: Repositorio JPA: acceso a SQLite
package CinePlus.demo.repository;

import CinePlus.demo.model.PedidoItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface PedidoItemRepository extends JpaRepository<PedidoItem, Long> {

    List<PedidoItem> findByPedidoId(Long pedidoId);

    List<PedidoItem> findByPedidoIdIn(Collection<Long> pedidoIds);
}
