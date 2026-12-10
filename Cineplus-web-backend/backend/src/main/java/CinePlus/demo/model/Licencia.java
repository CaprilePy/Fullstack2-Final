// Licencia: Entidad JPA: representa una tabla
package CinePlus.demo.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data 
@AllArgsConstructor
@NoArgsConstructor
public class Licencia {
    private Long id;
    private String tipo;
    private String codigo;

}
