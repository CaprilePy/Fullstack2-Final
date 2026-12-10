// AuthContext: Seguridad: tokens y control de acceso
package CinePlus.demo.security;

import CinePlus.demo.exception.AccesoDenegadoException;
import CinePlus.demo.exception.NoAutenticadoException;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;

/** Acceso al usuario de la petición actual desde cualquier servicio. */
public final class AuthContext {

    public static final String ATRIBUTO = "cineplus.authUser";

    private AuthContext() {
    }

    // Método actual
    public static AuthUser actual() {
        RequestAttributes ra = RequestContextHolder.getRequestAttributes();
        if (ra == null) {
            return null;
        }
        return (AuthUser) ra.getAttribute(ATRIBUTO, RequestAttributes.SCOPE_REQUEST);
    }

    // Método exigir
    public static AuthUser exigir() {
        AuthUser u = actual();
        if (u == null) {
            throw new NoAutenticadoException("Debes iniciar sesión");
        }
        return u;
    }

    // Método exigirAdmin
    public static void exigirAdmin() {
        if (!exigir().esAdmin()) {
            throw new AccesoDenegadoException("Solo un administrador puede hacer esto");
        }
    }

    /** Permite el paso si el usuario actual es admin o es el dueño de los datos. */
    // Método exigirPropietario
    public static void exigirPropietario(Long usuarioId) {
        AuthUser u = exigir();
        if (!u.esAdmin() && !u.id().equals(usuarioId)) {
            throw new AccesoDenegadoException("No puedes acceder a datos de otro usuario");
        }
    }
}
