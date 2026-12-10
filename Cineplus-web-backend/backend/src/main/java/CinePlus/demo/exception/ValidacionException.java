// ValidacionException: Manejo de errores de la API
package CinePlus.demo.exception;

/** Datos de entrada inválidos o incompletos (HTTP 400). */
public class ValidacionException extends RuntimeException {
    public ValidacionException(String mensaje) {
        super(mensaje);
    }
}
