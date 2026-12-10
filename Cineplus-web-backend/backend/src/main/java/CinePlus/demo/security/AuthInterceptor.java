// AuthInterceptor: Seguridad: tokens y control de acceso
package CinePlus.demo.security;

import CinePlus.demo.exception.AccesoDenegadoException;
import CinePlus.demo.exception.NoAutenticadoException;
import CinePlus.demo.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Lee el token (Authorization: Bearer ...) y aplica la regla de acceso por ruta.
 * Lo que no aparece en la lista queda reservado a administradores.
 * Las reglas "solo el dueño" (entradas y perfil propio) se comprueban en los servicios con AuthContext.
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    private enum Nivel { PUBLICO, AUTENTICADO, ADMIN }

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) {
            return true; // preflight de CORS
        }
        AuthUser usuario = null;
        String cabecera = req.getHeader("Authorization");
        if (cabecera != null && cabecera.startsWith("Bearer ")) {
            usuario = tokenService.verificar(cabecera.substring(7).trim())
                    .flatMap(usuarioRepository::findById)
                    .map(u -> new AuthUser(u.getId(), u.getRol()))
                    .orElse(null);
        }
        if (usuario != null) {
            req.setAttribute(AuthContext.ATRIBUTO, usuario);
        }
        Nivel nivel = nivel(req.getMethod(), req.getRequestURI());
        if (nivel == Nivel.PUBLICO) {
            return true;
        }
        if (usuario == null) {
            throw new NoAutenticadoException("Debes iniciar sesión");
        }
        if (nivel == Nivel.ADMIN && !usuario.esAdmin()) {
            throw new AccesoDenegadoException("Solo un administrador puede hacer esto");
        }
        return true;
    }

    private Nivel nivel(String metodo, String uri) {
        String p = uri.length() > 1 && uri.endsWith("/") ? uri.substring(0, uri.length() - 1) : uri;
        boolean get = "GET".equalsIgnoreCase(metodo);

        if ("POST".equalsIgnoreCase(metodo) && (p.equals("/api/usuarios/registro") || p.equals("/api/usuarios/login"))) {
            return Nivel.PUBLICO;
        }
        // Cartelera, funciones y tienda: cualquiera puede ver, solo admin modifica
        if (p.startsWith("/api/peliculas") || p.startsWith("/api/funciones") || p.startsWith("/api/productos")) {
            return get ? Nivel.PUBLICO : Nivel.ADMIN;
        }
        // Checkout: se puede comprar como invitado; ver los pedidos es solo de admin
        if (p.equals("/api/pedidos")) {
            return "POST".equalsIgnoreCase(metodo) ? Nivel.PUBLICO : Nivel.ADMIN;
        }
        if (p.equals("/api/usuarios")) {
            return Nivel.ADMIN;
        }
        if (p.startsWith("/api/usuarios/")) {
            return "DELETE".equalsIgnoreCase(metodo) ? Nivel.ADMIN : Nivel.AUTENTICADO;
        }
        // Entradas: listar todo es de admin; comprar y ver las propias, de cualquier usuario logueado
        if (p.matches("/api/v[12]/entradas")) {
            return get ? Nivel.ADMIN : Nivel.AUTENTICADO;
        }
        if (p.matches("/api/v[12]/entradas/pelicula/.*") || p.startsWith("/api/v2/entradas/precio/")) {
            return Nivel.ADMIN;
        }
        if (p.matches("/api/v[12]/entradas/.*")) {
            return Nivel.AUTENTICADO;
        }
        return Nivel.ADMIN;
    }
}
