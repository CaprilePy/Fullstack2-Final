// PasswordUtil: Funciones de apoyo
package CinePlus.demo.util;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/** Hash de contraseñas con PBKDF2 (incluido en el JDK, sin dependencias extra). Formato: salt:hash en Base64. */
public final class PasswordUtil {

    private static final int ITERACIONES = 120_000;
    private static final int BITS_CLAVE = 256;

    private PasswordUtil() {
    }

    // Método hash
    public static String hash(String password) {
        byte[] salt = new byte[16];
        new SecureRandom().nextBytes(salt);
        byte[] derivada = derivar(password.toCharArray(), salt);
        return Base64.getEncoder().encodeToString(salt) + ":" + Base64.getEncoder().encodeToString(derivada);
    }

    // Método verificar
    public static boolean verificar(String password, String almacenado) {
        if (password == null || almacenado == null || !almacenado.contains(":")) {
            return false;
        }
        String[] partes = almacenado.split(":");
        byte[] salt = Base64.getDecoder().decode(partes[0]);
        byte[] esperado = Base64.getDecoder().decode(partes[1]);
        return MessageDigest.isEqual(esperado, derivar(password.toCharArray(), salt));
    }

    private static byte[] derivar(char[] password, byte[] salt) {
        try {
            PBEKeySpec spec = new PBEKeySpec(password, salt, ITERACIONES, BITS_CLAVE);
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("No se pudo calcular el hash de la contraseña", e);
        }
    }
}
