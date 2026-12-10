// Producto: Entidad JPA: representa una tabla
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
 * Producto de la tienda (combos, entradas, merch).
 * Los nombres de los campos (title, price, category, image, stock) son los que usa el frontend React.
 */
@Entity
@Table(name = "productos")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Producto {

    /** Un producto con stock menor o igual a este valor se considera en estado crítico. */
    public static final int STOCK_CRITICO = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private double price;
    private String category;
    private String image; // ruta pública del frontend, ej. /img/comboduo.jpg
    private int stock;
}
