// Funcion: Entidad JPA: representa una tabla
package CinePlus.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Una función es una película proyectada en una sala a una hora concreta. */
@Entity
@Table(name = "funciones")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Funcion {

    public static final int CAPACIDAD_POR_DEFECTO = 40;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer peliculaId;
    private String sala;
    private String fechaHora; // ISO-8601 sin segundos, ej. 2026-11-20T19:30
    private double precio;
    private Integer capacidad;
}
