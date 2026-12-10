// CredencialesInvalidasException: Manejo de errores de la API
package CinePlus.demo.exception;

/** Email o contraseña incorrectos (HTTP 401). */
public class CredencialesInvalidasException extends RuntimeException {
    public CredencialesInvalidasException(String mensaje) {
        super(mensaje);
    }
}
