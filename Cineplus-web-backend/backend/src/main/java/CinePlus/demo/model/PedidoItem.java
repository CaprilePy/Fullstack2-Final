// PedidoItem: Entidad JPA: representa una tabla
package CinePlus.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Línea de un pedido. Guarda el título y el precio del momento, así el historial no cambia si se edita o borra el producto. */
@Entity
@Table(name = "pedido_items")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class PedidoItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long pedidoId;
    private Long productoId;
    private String titulo;
    private double precioUnitario;
    private int cantidad;
}
