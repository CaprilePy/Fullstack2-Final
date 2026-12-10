// ProductoService: Servicio: lógica de negocio
package CinePlus.demo.services;

import CinePlus.demo.exception.RecursoNoEncontradoException;
import CinePlus.demo.exception.ValidacionException;
import CinePlus.demo.model.Producto;
import CinePlus.demo.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductoService {

    private static final String IMAGEN_POR_DEFECTO = "/img/banner.jpg";
    private static final String CATEGORIA_POR_DEFECTO = "Combos";

    @Autowired
    private ProductoRepository repository;

    /** Todos los productos, o solo los de una categoría si se indica. */
    // Método listar
    public List<Producto> listar(String category) {
        if (category == null || category.isBlank()) {
            return repository.findAllByOrderByIdAsc();
        }
        return repository.findByCategoryIgnoreCaseOrderByIdAsc(category.trim());
    }

    /** Productos con stock crítico (stock <= 5), los más urgentes primero. */
    // Método criticos
    public List<Producto> criticos() {
        return repository.findByStockLessThanEqualOrderByStockAscIdAsc(Producto.STOCK_CRITICO);
    }

    // Método buscar
    public Producto buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado con id: " + id));
    }

    // Método crear
    public Producto crear(Producto p) {
        p.setId(null);
        validar(p);
        return repository.save(p);
    }

    // Método actualizar
    public Producto actualizar(Long id, Producto p) {
        buscar(id);
        p.setId(id);
        validar(p);
        return repository.save(p);
    }

    // Método eliminar
    public void eliminar(Long id) {
        buscar(id);
        repository.deleteById(id);
    }

    private void validar(Producto p) {
        if (p.getTitle() == null || p.getTitle().isBlank()) {
            throw new ValidacionException("El título es obligatorio");
        }
        if (p.getTitle().trim().length() > 120) {
            throw new ValidacionException("El título no puede superar los 120 caracteres");
        }
        if (p.getPrice() <= 0) {
            throw new ValidacionException("El precio debe ser mayor a 0");
        }
        if (p.getStock() < 0) {
            throw new ValidacionException("El stock no puede ser negativo");
        }
        p.setTitle(p.getTitle().trim());
        p.setCategory(p.getCategory() == null || p.getCategory().isBlank() ? CATEGORIA_POR_DEFECTO : p.getCategory().trim());
        p.setImage(p.getImage() == null || p.getImage().isBlank() ? IMAGEN_POR_DEFECTO : p.getImage().trim());
    }
}
