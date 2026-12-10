// RecursoNoEncontradoException: Manejo de errores de la API
package CinePlus.demo.exception;

/** Se lanza cuando un recurso pedido por id no existe (HTTP 404). */
public class RecursoNoEncontradoException extends RuntimeException {
    public RecursoNoEncontradoException(String mensaje) {
        super(mensaje);
    }
}
