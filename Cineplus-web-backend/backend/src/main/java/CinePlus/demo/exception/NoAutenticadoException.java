// NoAutenticadoException: Manejo de errores de la API
package CinePlus.demo.exception;

/** Falta el token o no es válido (HTTP 401). */
public class NoAutenticadoException extends RuntimeException {
    public NoAutenticadoException(String mensaje) {
        super(mensaje);
    }
}
