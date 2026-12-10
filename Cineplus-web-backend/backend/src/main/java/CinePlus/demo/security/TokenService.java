// TokenService: Servicio: lógica de negocio
package CinePlus.demo.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

/**
 * Tokens firmados con HMAC-SHA256, sin librerías externas. Formato: base64url("id:expiraEpoch").firma
 *
 * Propiedades opcionales en application.properties:
 *   cineplus.auth.secret=una-clave-larga-y-secreta   (si falta, se genera una al azar y los tokens
 *                                                     dejan de valer cada vez que reinicias el servidor)
 *   cineplus.auth.ttl-horas=12
 */
@Component
public class TokenService {

    private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder B64D = Base64.getUrlDecoder();

    private final byte[] secreto;
    private final long ttlHoras;

    public TokenService(@Value("${cineplus.auth.secret:}") String secretoConfigurado,
                        @Value("${cineplus.auth.ttl-horas:12}") long ttlHoras) {
        if (secretoConfigurado == null || secretoConfigurado.isBlank()) {
            this.secreto = new byte[32];
            new SecureRandom().nextBytes(this.secreto);
        } else {
            this.secreto = secretoConfigurado.getBytes(StandardCharsets.UTF_8);
        }
        this.ttlHoras = ttlHoras;
    }

    // Método crear
    public String crear(Long usuarioId) {
        long expira = Instant.now().plusSeconds(ttlHoras * 3600).getEpochSecond();
        String payload = B64.encodeToString((usuarioId + ":" + expira).getBytes(StandardCharsets.UTF_8));
        return payload + "." + B64.encodeToString(firmar(payload));
    }

    /** Devuelve el id del usuario si el token es válido y no ha expirado. */
    // Método verificar
    public Optional<Long> verificar(String token) {
        try {
            String[] partes = token.split("\\.");
            if (partes.length != 2) {
                return Optional.empty();
            }
            byte[] firmaRecibida = B64D.decode(partes[1]);
            if (!MessageDigest.isEqual(firmaRecibida, firmar(partes[0]))) {
                return Optional.empty();
            }
            String[] datos = new String(B64D.decode(partes[0]), StandardCharsets.UTF_8).split(":");
            if (datos.length != 2 || Long.parseLong(datos[1]) < Instant.now().getEpochSecond()) {
                return Optional.empty();
            }
            return Optional.of(Long.parseLong(datos[0]));
        } catch (IllegalArgumentException e) { // base64 o número mal formados
            return Optional.empty();
        }
    }

    private byte[] firmar(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secreto, "HmacSHA256"));
            return mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("No se pudo firmar el token", e);
        }
    }
}
