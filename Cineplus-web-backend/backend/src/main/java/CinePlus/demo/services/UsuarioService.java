// UsuarioService: Servicio: lógica de negocio
package CinePlus.demo.services;

import CinePlus.demo.exception.ConflictoException;
import CinePlus.demo.exception.CredencialesInvalidasException;
import CinePlus.demo.exception.RecursoNoEncontradoException;
import CinePlus.demo.exception.ValidacionException;
import CinePlus.demo.model.Usuario;
import CinePlus.demo.repository.EntradaRepository;
import CinePlus.demo.repository.UsuarioRepository;
import CinePlus.demo.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private EntradaRepository entradaRepository;

    // Método listar
    public List<Usuario> listar() {
        return usuarioRepository.findAll();
    }

    // Método buscar
    public Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado con id: " + id));
    }

    // Método registrar
    public Usuario registrar(String nombre, String email, String password) {
        String emailNormalizado = validarDatos(nombre, email);
        if (password == null || password.length() < 6) {
            throw new ValidacionException("La contraseña debe tener al menos 6 caracteres");
        }
        if (usuarioRepository.existsByEmailIgnoreCase(emailNormalizado)) {
            throw new ConflictoException("Ya existe una cuenta con ese email");
        }
        Usuario u = new Usuario();
        u.setNombre(nombre.trim());
        u.setEmail(emailNormalizado);
        u.setPasswordHash(PasswordUtil.hash(password));
        u.setRol("CLIENTE");
        return usuarioRepository.save(u);
    }

    // Método login
    public Usuario login(String email, String password) {
        Usuario u = email == null ? null : usuarioRepository.findByEmailIgnoreCase(email.trim()).orElse(null);
        if (u == null || !PasswordUtil.verificar(password, u.getPasswordHash())) {
            throw new CredencialesInvalidasException("Email o contraseña incorrectos");
        }
        return u;
    }

    /** La contraseña es opcional al actualizar: si viene vacía se conserva la actual. */
    // Método actualizar
    public Usuario actualizar(Long id, String nombre, String email, String password) {
        Usuario u = buscar(id);
        String emailNormalizado = validarDatos(nombre, email);
        boolean emailOcupado = usuarioRepository.findByEmailIgnoreCase(emailNormalizado)
                .filter(otro -> !otro.getId().equals(id)).isPresent();
        if (emailOcupado) {
            throw new ConflictoException("Ya existe una cuenta con ese email");
        }
        u.setNombre(nombre.trim());
        u.setEmail(emailNormalizado);
        if (password != null && !password.isEmpty()) {
            if (password.length() < 6) {
                throw new ValidacionException("La contraseña debe tener al menos 6 caracteres");
            }
            u.setPasswordHash(PasswordUtil.hash(password));
        }
        return usuarioRepository.save(u);
    }

    // Método eliminar
    public void eliminar(Long id) {
        buscar(id);
        if (entradaRepository.countByUsuarioId(id) > 0) {
            throw new ConflictoException("No se puede eliminar un usuario que tiene entradas compradas");
        }
        usuarioRepository.deleteById(id);
    }

    private String validarDatos(String nombre, String email) {
        if (nombre == null || nombre.isBlank()) {
            throw new ValidacionException("El nombre es obligatorio");
        }
        if (email == null || !email.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new ValidacionException("El email no es válido");
        }
        return email.trim().toLowerCase();
    }
}
