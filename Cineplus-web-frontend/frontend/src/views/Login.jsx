// Vista Login: define sus campos y usa el formulario compartido
import { Link, useNavigate } from 'react-router-dom';
import { AuthForm } from '../components/AuthForm';
import { authService } from '../services/authService';
import { validarLogin } from '../utils/validaciones';

// Campos del formulario
const CAMPOS = [
  { name: 'email', label: 'Correo', type: 'email', autoComplete: 'email', placeholder: 'nombre@correo.cl' },
  { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'current-password', placeholder: 'Tu contraseña' },
];

export const Login = ({ onLogin }) => {
  const navigate = useNavigate(); // para redirigir con React-Router

  // Llama a la API, guarda el usuario en el estado y redirige
  const enviar = async (v) => {
    const usuario = await authService.login(v.email, v.password);
    onLogin(usuario);
    navigate(usuario.rol === 'ADMIN' ? '/admin' : '/');
  };

  return (
    <AuthForm titulo="Iniciar sesión" campos={CAMPOS} validar={validarLogin} onEnviar={enviar} boton="Ingresar">
      <p className="text-center mt-3 mb-0"><Link to="/registro">Crear una cuenta</Link></p>
    </AuthForm>
  );
};
