// UsuarioController: Controlador REST: recibe peticiones HTTP
package CinePlus.demo.controller;

import CinePlus.demo.model.Usuario;
import CinePlus.demo.security.AuthContext;
import CinePlus.demo.security.TokenService;
import CinePlus.demo.services.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    public record RegistroRequest(String nombre, String email, String password) {
    }

    public record LoginRequest(String email, String password) {
    }

    /** Respuesta de registro y login: el token se envía luego en la cabecera Authorization: Bearer <token>. */
    public record AuthResponse(String token, Usuario usuario) {
    }

    @Autowired
    private UsuarioService service;

    @Autowired
    private TokenService tokenService;

    // Endpoint POST
    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse registro(@RequestBody RegistroRequest r) {
        Usuario u = service.registrar(r.nombre(), r.email(), r.password());
        return new AuthResponse(tokenService.crear(u.getId()), u);
    }

    // Endpoint POST
    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest r) {
        Usuario u = service.login(r.email(), r.password());
        return new AuthResponse(tokenService.crear(u.getId()), u);
    }

    // Endpoint GET
    @GetMapping
    public List<Usuario> listar() {
        AuthContext.exigirAdmin();
        return service.listar();
    }

    // Endpoint GET
    @GetMapping("/{id}")
    public Usuario getById(@PathVariable Long id) {
        AuthContext.exigirPropietario(id);
        return service.buscar(id);
    }

    // Endpoint PUT
    @PutMapping("/{id}")
    public Usuario actualizar(@PathVariable Long id, @RequestBody RegistroRequest r) {
        AuthContext.exigirPropietario(id);
        return service.actualizar(id, r.nombre(), r.email(), r.password());
    }

    // Endpoint DELETE
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        AuthContext.exigirAdmin();
        service.eliminar(id);
    }
}
