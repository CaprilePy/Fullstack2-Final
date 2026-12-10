// DataLoader: Configuración de Spring
package CinePlus.demo.config;

import CinePlus.demo.model.Funcion;
import CinePlus.demo.model.Pelicula;
import CinePlus.demo.model.Producto;
import CinePlus.demo.model.Usuario;
import CinePlus.demo.repository.FuncionRepository;
import CinePlus.demo.repository.PeliculaRepository;
import CinePlus.demo.repository.ProductoRepository;
import CinePlus.demo.repository.UsuarioRepository;
import CinePlus.demo.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Datos iniciales para desarrollo. Se insertan cuando la tabla correspondiente está vacía.
 * Además reemplaza las películas ficticias de versiones anteriores por la cartelera real
 * y vuelve a programar funciones cuando todas las existentes ya pasaron.
 *
 * Cuentas de prueba (cámbialas antes de publicar nada):
 *   admin@cineplus.cl   / admin123
 *   cliente@cineplus.cl / cliente123
 */
@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PeliculaRepository peliculaRepository;

    @Autowired
    private FuncionRepository funcionRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            usuarioRepository.save(usuario("Administrador", "admin@cineplus.cl", "admin123", "ADMIN"));
            usuarioRepository.save(usuario("Cliente Demo", "cliente@cineplus.cl", "cliente123", "CLIENTE"));
        }
        reemplazarPeliculasDeEjemplo();
        if (peliculaRepository.count() == 0) {
            cargarCartelera();
        }
        if (funcionRepository.count() == 0 || todasLasFuncionesPasaron()) {
            reprogramarFunciones();
        }
        if (productoRepository.count() == 0) {
            // Imágenes: viven en la carpeta public/img del frontend
            productoRepository.save(producto("Combo Duo", 12000, "Combos", "/img/comboduo.jpg", 10));
            productoRepository.save(producto("Combo 3 Entradas", 18000, "Combos", "/img/combo3entradas.jpg", 3));
            productoRepository.save(producto("Combo Individual", 8500, "Combos", "/img/comboindividual.jpg", 15));
            productoRepository.save(producto("Combo Nachos con Queso", 10500, "Combos", "/img/combonachos.jpg", 12));
            productoRepository.save(producto("Combo Mega Dulce", 13500, "Combos", "/img/combodulce.jpg", 8));
            productoRepository.save(producto("Entrada 2D", 6500, "Entradas", "/img/entrada2d.jpg", 50));
            productoRepository.save(producto("Polera Coleccionable CinePlus", 15000, "Merch", "/img/polera.jpg", 8));
        }
        actualizarImagenPolera();
        asignarAfiches();
    }

    // Películas de ejemplo de versiones anteriores del proyecto (ficticias): se reemplazan por la cartelera real.
    private static final Set<String> PELICULAS_DE_EJEMPLO = Set.of(
            "Noche en Valparaíso", "Cumbre Infinita", "El Último Proyector",
            "Sombras en el Desierto", "Ciudad de Neón", "La Receta de la Abuela");

    private void reemplazarPeliculasDeEjemplo() {
        List<Pelicula> viejas = new ArrayList<>();
        for (Pelicula p : peliculaRepository.findAll()) {
            if (PELICULAS_DE_EJEMPLO.contains(p.getTitulo())) {
                viejas.add(p);
            }
        }
        if (viejas.isEmpty()) {
            return;
        }
        for (Pelicula p : viejas) {
            funcionRepository.deleteAll(funcionRepository.findByPeliculaIdOrderByFechaHora(p.getId()));
        }
        peliculaRepository.deleteAll(viejas);
        cargarCartelera();
        // Las funciones de las películas nuevas se crean enseguida, en reprogramarFunciones()
        reprogramarFunciones();
    }

    private void cargarCartelera() {
        // Títulos reales en cartelera (noviembre 2026). Sinopsis escritas con palabras propias.
        // La clasificación por edad se deja vacía: complétala con la oficial de cada película.
        peliculaRepository.save(pelicula("Los juegos del hambre: Amanecer en la cosecha", "Ciencia ficción", false, null,
                "Un joven Haymitch Abernathy debe sobrevivir a unos Juegos en los que el Capitolio duplica la cantidad de tributos."));
        peliculaRepository.save(pelicula("Godzilla Minus Zero", "Acción", false, null,
                "Dos años después de la devastación, la familia Shikishima vuelve a enfrentarse al monstruo que marcó al Japón de posguerra."));
        peliculaRepository.save(pelicula("Hechizo: Bienvenidos a Hexe", "Animación", false, null,
                "Billie descubre que tiene poderes mágicos y llega al reino de Hexe, donde empieza a desentrañar secretos de su familia."));
        peliculaRepository.save(pelicula("El gato con sombrero", "Familiar", false, null,
                "El célebre gato del Dr. Seuss ayuda a dos hermanos a adaptarse a su nueva ciudad con una aventura animada y desordenada."));
        peliculaRepository.save(pelicula("Rocky", "Drama", false, 119,
                "Reestreno por sus 50 años: un boxeador de Filadelfia recibe la oportunidad de pelear contra el campeón mundial."));
        peliculaRepository.save(pelicula("Yo soy Rocky", "Drama", true, null,
                "La historia de cómo Sylvester Stallone escribió el guion de Rocky y peleó por protagonizarlo antes de ser estrella."));
        peliculaRepository.save(pelicula("Cómo robar un banco", "Suspenso", false, null,
                "Una banda de ladrones transmite sus golpes en redes sociales y se vuelve famosa, hasta que un agente del FBI les sigue la pista."));
        peliculaRepository.save(pelicula("Mi robot y yo", "Ciencia ficción", false, null,
                "Celeste parte en su primera misión espacial y deja en la Tierra al robot que la crió, que buscará la forma de reencontrarse con ella."));
        peliculaRepository.save(pelicula("Caballo salvaje nueve", "Drama", true, null,
                "Poco antes del golpe de Estado de 1973, dos agentes de la CIA viajan a Isla de Pascua y su misión se complica."));
        peliculaRepository.save(pelicula("La nueva Focker", "Comedia", false, null,
                "Greg Focker enfrenta una nueva etapa cuando su hijo anuncia su compromiso y le reaparecen viejas inseguridades."));
    }

    private boolean todasLasFuncionesPasaron() {
        String hoy = LocalDate.now().atStartOfDay().toString();
        for (Funcion f : funcionRepository.findAll()) {
            if (f.getFechaHora() != null && f.getFechaHora().compareTo(hoy) >= 0) {
                return false;
            }
        }
        return true;
    }

    /** Borra las funciones pasadas y crea 3 días de funciones, a partir de hoy, para cada película. */
    private void reprogramarFunciones() {
        funcionRepository.deleteAll(funcionRepository.findAll());
        List<Pelicula> peliculas = peliculaRepository.findAll();
        int[][] horarios = {{19, 0}, {16, 30}, {21, 30}};
        for (int i = 0; i < peliculas.size(); i++) {
            for (int d = 0; d < 3; d++) {
                int[] h = horarios[(i + d) % horarios.length];
                Funcion f = new Funcion();
                f.setPeliculaId(peliculas.get(i).getId());
                f.setSala("Sala " + (1 + (i + d) % 3));
                f.setFechaHora(LocalDate.now().plusDays(d).atTime(h[0], h[1]).toString());
                f.setPrecio(h[0] >= 21 ? 6500 : 5000);
                f.setCapacidad(Funcion.CAPACIDAD_POR_DEFECTO);
                funcionRepository.save(f);
            }
        }
    }

    // Afiches originales (arte propio, sin derechos de autor) guardados en frontend/public/img/posters/
    private static final Map<String, String> AFICHES = Map.of(
            "Los juegos del hambre: Amanecer en la cosecha", "/img/posters/hambre.jpg",
            "Godzilla Minus Zero", "/img/posters/godzilla.jpg",
            "Hechizo: Bienvenidos a Hexe", "/img/posters/hechizo.jpg",
            "El gato con sombrero", "/img/posters/gato.jpg",
            "Rocky", "/img/posters/rocky.jpg",
            "Yo soy Rocky", "/img/posters/yo-soy-rocky.jpg",
            "Cómo robar un banco", "/img/posters/robar-banco.jpg",
            "Mi robot y yo", "/img/posters/mi-robot.jpg",
            "Caballo salvaje nueve", "/img/posters/caballo-salvaje.jpg",
            "La nueva Focker", "/img/posters/focker.jpg");

    /** Pone el afiche a las películas que aún no tienen uno (también a las que ya estaban guardadas en la base). */
    private void asignarAfiches() {
        for (Pelicula p : peliculaRepository.findAll()) {
            String afiche = AFICHES.get(p.getTitulo());
            if (afiche != null && (p.getPosterUrl() == null || p.getPosterUrl().isBlank())) {
                p.setPosterUrl(afiche);
                peliculaRepository.save(p);
            }
        }
    }

    /** La polera usaba antes la imagen del banner; ahora tiene su propia foto. */
    private void actualizarImagenPolera() {
        for (Producto p : productoRepository.findAll()) {
            if ("Polera Coleccionable CinePlus".equals(p.getTitle()) && "/img/banner.jpg".equals(p.getImage())) {
                p.setImage("/img/polera.jpg");
                productoRepository.save(p);
            }
        }
    }

    private Producto producto(String title, double price, String category, String image, int stock) {
        Producto p = new Producto();
        p.setTitle(title);
        p.setPrice(price);
        p.setCategory(category);
        p.setImage(image);
        p.setStock(stock);
        return p;
    }

    private Usuario usuario(String nombre, String email, String password, String rol) {
        Usuario u = new Usuario();
        u.setNombre(nombre);
        u.setEmail(email);
        u.setPasswordHash(PasswordUtil.hash(password));
        u.setRol(rol);
        return u;
    }

    private Pelicula pelicula(String titulo, String genero, boolean indie, Integer duracion, String sinopsis) {
        Pelicula p = new Pelicula();
        p.setTitulo(titulo);
        p.setGenero(genero);
        p.setEsIndependiente(indie);
        p.setDuracionMin(duracion);
        p.setSinopsis(sinopsis);
        return p;
    }
}
