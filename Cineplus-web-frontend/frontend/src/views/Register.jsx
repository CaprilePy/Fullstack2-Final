// Vista Register: define sus campos y usa el formulario compartido
import { Link, useNavigate } from 'react-router-dom';
import { AuthForm } from '../components/AuthForm';
import { authService } from '../services/authService';
import { validarRegistro } from '../utils/validaciones';

// Campos del formulario
const CAMPOS = [
  { name: 'nombre', label: 'Nombre', autoComplete: 'name', placeholder: 'Tu nombre' },
  { name: 'email', label: 'Correo', type: 'email', autoComplete: 'email', placeholder: 'nombre@correo.cl' },
  { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'new-password', placeholder: 'Mínimo 6 caracteres' },
];

export const Register = ({ onLogin }) => {
  const navigate = useNavigate(); // para redirigir con React-Router

  // Llama a la API, guarda el usuario en el estado y redirige
  const enviar = async (v) => {
    const usuario = await authService.register(v.nombre, v.email, v.password);
    onLogin(usuario);
    navigate('/');
  };

  return (
    <AuthForm titulo="Crear cuenta" campos={CAMPOS} validar={validarRegistro} onEnviar={enviar} boton="Registrarme">
      <p className="text-center mt-3 mb-0"><Link to="/login">Ya tengo cuenta</Link></p>
    </AuthForm>
  );
};
