// ProductoRepository: Repositorio JPA: acceso a SQLite
package CinePlus.demo.repository;

import CinePlus.demo.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findAllByOrderByIdAsc();

    List<Producto> findByCategoryIgnoreCaseOrderByIdAsc(String category);

    List<Producto> findByStockLessThanEqualOrderByStockAscIdAsc(int stock);
}
