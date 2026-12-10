// AccesoDenegadoException: Manejo de errores de la API
package CinePlus.demo.exception;

/** El usuario está identificado pero no tiene permiso (HTTP 403). */
public class AccesoDenegadoException extends RuntimeException {
    public AccesoDenegadoException(String mensaje) {
        super(mensaje);
    }
}
