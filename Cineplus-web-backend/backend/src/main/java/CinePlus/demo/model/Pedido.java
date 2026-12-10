// Pedido: Entidad JPA: representa una tabla
package CinePlus.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Pedido generado en el checkout. Los datos del cliente y de entrega usan los mismos nombres
 * que el formulario del frontend (nombre, apellido, correo, calle, depto, region, comuna).
 * Sus productos están en la tabla pedido_items.
 */
@Entity
@Table(name = "pedidos")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Pedido {

    public static final String PAGADO = "PAGADO";
    public static final String RECHAZADO = "RECHAZADO";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String numero; // el que se muestra al cliente, ej. 20260007
    private String fecha;  // ISO-8601, ej. 2026-11-11T22:15:03

    private String nombre;
    private String apellido;
    private String correo;
    private String calle;
    private String depto;
    private String region;
    private String comuna;

    private double total;
    private String estado; // PAGADO o RECHAZADO

    private Long usuarioId; // solo si quien compra tenía sesión iniciada
}
