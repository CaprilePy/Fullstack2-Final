// AuthUser: Seguridad: tokens y control de acceso
package CinePlus.demo.security;

/** Usuario autenticado en la petición actual (el rol se lee de la base en cada request). */
public record AuthUser(Long id, String rol) {

    // Método esAdmin
    public boolean esAdmin() {
        return "ADMIN".equals(rol);
    }
}
