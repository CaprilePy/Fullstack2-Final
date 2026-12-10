// Suscripcion: Entidad JPA: representa una tabla
package CinePlus.demo.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data 
@AllArgsConstructor
@NoArgsConstructor
public class Suscripcion {
    private Long id;
    private String plan;
    private boolean accesoStreaming;
}

