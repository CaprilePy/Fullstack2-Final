// Pelicula: Entidad JPA: representa una tabla
package CinePlus.demo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "peliculas")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Pelicula {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String titulo;
    private String genero;
    private boolean esIndependiente;

    // Datos que una cartelera real necesita (todos opcionales)
    @Column(length = 1000)
    private String sinopsis;
    private Integer duracionMin;
    private String clasificacion;
    private String posterUrl;
}
