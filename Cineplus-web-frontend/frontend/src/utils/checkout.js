// checkout: Funciones de apoyo
export const calcularTotalCarrito = (cart) =>
  cart.reduce((total, item) => total + Number(item.price) * Number(item.quantity), 0);

export const validarDatosCheckout = ({ nombre, apellido, correo, calle, comuna }) => {
  const correoValido = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo || '');
  return Boolean(nombre?.trim() && apellido?.trim() && correoValido && calle?.trim() && comuna?.trim());
};
