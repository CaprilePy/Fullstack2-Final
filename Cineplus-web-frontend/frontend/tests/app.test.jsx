// Pruebas unitarias: lógica, servicios (Axios simulado) y componentes
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import { validarLogin, validarRegistro, validarProducto } from '../src/utils/validaciones';
import { calcularTotalCarrito, validarDatosCheckout } from '../src/utils/checkout';
import { fondoPoster, formatoHora, formatoDia } from '../src/utils/cine';
import { session } from '../src/services/session';
import { request } from '../src/services/api';
import { AuthForm } from '../src/components/AuthForm';

jest.mock('axios'); // no se hacen peticiones reales
beforeEach(() => { localStorage.clear(); jest.resetAllMocks(); }); // cada prueba parte limpia

const ok = { nombre: 'Ana', email: 'a@b.cl', password: '123456' };
const compra = { nombre: 'Ana', apellido: 'Soto', correo: 'a@b.cl', calle: 'Uno 1', comuna: 'Maipú' };

// Validaciones de formularios
test('login válido', () => expect(validarLogin(ok)).toEqual({}));
test('correo inválido', () => expect(validarLogin({ ...ok, email: 'x' }).email).toBeDefined());
test('contraseña vacía', () => expect(validarLogin({ ...ok, password: '' }).password).toBeDefined());
test('registro válido', () => expect(validarRegistro(ok)).toEqual({}));
test('nombre vacío', () => expect(validarRegistro({ ...ok, nombre: ' ' }).nombre).toBeDefined());
test('contraseña corta', () => expect(validarRegistro({ ...ok, password: '123' }).password).toBeDefined());
// Carrito y checkout
test('carrito vacío suma 0', () => expect(calcularTotalCarrito([])).toBe(0));
test('suma precio por cantidad', () => expect(calcularTotalCarrito([{ price: 1000, quantity: 2 }, { price: 500, quantity: 1 }])).toBe(2500));
test('checkout completo', () => expect(validarDatosCheckout(compra)).toBe(true));
test('checkout sin comuna', () => expect(validarDatosCheckout({ ...compra, comuna: '' })).toBe(false));
// Formatos
test('fondo según género', () => expect(fondoPoster('Drama')).not.toBe(fondoPoster('Otro')));
test('hora inválida se devuelve igual', () => expect(formatoHora('x')).toBe('x'));
test('fecha de hoy', () => expect(formatoDia(new Date().toISOString())).toBe('Hoy'));
// Sesión
test('guarda y lee la sesión', () => { session.save('t', ok); expect(session.getUser()).toEqual(ok); });
test('cierra la sesión', () => { session.save('t', ok); session.clear(); expect(session.getToken()).toBeNull(); });
// API con Axios simulado
test('envía el token', async () => {
  session.save('abc', ok); axios.mockResolvedValue({ status: 200, data: [] });
  await request('/api/x');
  expect(axios.mock.calls[0][0].headers.Authorization).toBe('Bearer abc');
});
test('204 devuelve null', async () => { axios.mockResolvedValue({ status: 204 }); expect(await request('/x', { method: 'DELETE' })).toBeNull(); });
test('401 borra la sesión', async () => {
  session.save('abc', ok); axios.mockResolvedValue({ status: 401, data: { mensaje: 'Venció' } });
  await expect(request('/x')).rejects.toThrow('Venció');
  expect(session.getToken()).toBeNull();
});
test('error de red', async () => { axios.mockRejectedValue(new Error()); await expect(request('/x')).rejects.toMatchObject({ status: 0 }); });
// Componente del formulario
const campos = [{ name: 'email', label: 'Correo' }, { name: 'password', label: 'Clave', type: 'password' }];
const montar = (onEnviar) => render(<AuthForm titulo="T" campos={campos} validar={validarLogin} onEnviar={onEnviar} boton="Ir" />);
const completar = () => {
  fireEvent.change(screen.getByLabelText('Correo'), { target: { value: ok.email } });
  fireEvent.change(screen.getByLabelText('Clave'), { target: { value: ok.password } });
  fireEvent.click(screen.getByText('Ir'));
};
test('muestra errores y no envía', () => {
  const fn = jest.fn(); montar(fn); fireEvent.click(screen.getByText('Ir'));
  expect(screen.getByText('Ingresa un correo válido')).toBeInTheDocument();
  expect(fn).not.toHaveBeenCalled();
});
test('envía datos válidos', async () => {
  const fn = jest.fn(); montar(fn); completar();
  await waitFor(() => expect(fn).toHaveBeenCalledWith({ email: ok.email, password: ok.password }));
});
test('muestra el error del servidor', async () => {
  montar(jest.fn().mockRejectedValue(new Error('Credenciales'))); completar();
  expect(await screen.findByText('Credenciales')).toBeInTheDocument();
});
// Validación de productos del panel admin
const prod = { title: 'Combo', price: 1000, stock: 0 };
test('producto válido', () => expect(validarProducto(prod)).toBe(''));
test('producto con precio 0', () => expect(validarProducto({ ...prod, price: 0 })).toMatch('precio'));
test('producto sin stock indicado', () => expect(validarProducto({ ...prod, stock: '' })).toMatch('stock'));
