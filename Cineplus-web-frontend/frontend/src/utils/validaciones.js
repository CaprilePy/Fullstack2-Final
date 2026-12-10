// Expresión regular básica para correos
const CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Devuelve un objeto con los errores del login (vacío = válido)
export const validarLogin = ({ email, password }) => {
  const errores = {};
  if (!CORREO.test(email.trim())) errores.email = 'Ingresa un correo válido';
  if (!password) errores.password = 'Ingresa tu contraseña';
  return errores;
};

// Registro: mismas reglas, más nombre obligatorio y mínimo 6 caracteres (igual que el backend)
export const validarRegistro = ({ nombre, email, password }) => {
  const errores = validarLogin({ email, password });
  if (!nombre.trim()) errores.nombre = 'El nombre es obligatorio';
  if (password.length < 6) errores.password = 'Mínimo 6 caracteres';
  return errores;
};

// Producto del panel admin: devuelve el primer error, o '' si es válido
export const validarProducto = ({ title, price, stock }) => {
  if (!title?.trim()) return 'El título es obligatorio';
  if (!(Number(price) > 0)) return 'El precio debe ser mayor que 0';
  if (String(stock).trim() === '' || !Number.isInteger(Number(stock)) || Number(stock) < 0) return 'El stock debe ser un entero de 0 o más';
  return '';
};
