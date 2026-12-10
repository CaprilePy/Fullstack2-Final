import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from '../../src/components/Navbar.jsx';
import { ProductCard } from '../../src/components/ProductCard.jsx';
import { productApi } from '../../src/services/productApi.js';
import { calcularTotalCarrito, validarDatosCheckout } from '../../src/utils/checkout.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const response = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => data === null ? '' : JSON.stringify(data),
});

describe('CinePlus: APIs, utilidades y componentes', () => {
  let host;
  let root;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('consulta el catálogo usado por la tienda al backend', async () => {
    const products = [{ id: 1, title: 'Combo Cine', price: 8000, stock: 5 }];
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(response(products)));

    await expectAsync(productApi.getAll()).toBeResolvedTo(products);
    expect(window.fetch).toHaveBeenCalledWith('/api/productos', jasmine.objectContaining({ method: 'GET' }));
  });

  it('consulta el endpoint de stock crítico', async () => {
    const products = [{ id: 4, title: 'Entrada 2D', stock: 2 }];
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(response(products)));

    await expectAsync(productApi.getCriticalStock()).toBeResolvedTo(products);
    expect(window.fetch).toHaveBeenCalledWith('/api/productos/criticos', jasmine.any(Object));
  });

  it('envía los datos normalizados al crear productos', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(response({ id: 3 })));

    await productApi.create({ title: 'Combo', price: '8500', stock: '6', category: 'Combos', image: '/combo.jpg' });
    const [url, options] = window.fetch.calls.mostRecent().args;
    expect(url).toBe('/api/productos');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual(jasmine.objectContaining({ price: 8500, stock: 6 }));
  });

  it('envía todos los campos al actualizar productos', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(response({ id: 7 })));

    await productApi.update(7, { title: 'Entrada', price: 5000, stock: 9, category: 'Entradas', image: '/entrada.jpg' });
    const [url, options] = window.fetch.calls.mostRecent().args;
    expect(url).toBe('/api/productos/7');
    expect(options.method).toBe('PUT');
    expect(JSON.parse(options.body).stock).toBe(9);
  });

  it('elimina productos con el método DELETE del backend', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(response(null, 204)));

    await expectAsync(productApi.delete(12)).toBeResolvedTo(null);
    expect(window.fetch).toHaveBeenCalledWith('/api/productos/12', jasmine.objectContaining({ method: 'DELETE' }));
  });

  it('calcula el total del carrito que presenta Checkout', () => {
    expect(calcularTotalCarrito([
      { price: 6500, quantity: 2 },
      { price: 12000, quantity: 1 },
    ])).toBe(25000);
  });

  it('calcula cero para un carrito vacío', () => {
    expect(calcularTotalCarrito([])).toBe(0);
  });

  it('valida los campos obligatorios y el correo del checkout', () => {
    expect(validarDatosCheckout({
      nombre: 'Pedro',
      apellido: 'Pérez',
      correo: 'pedro@example.com',
      calle: 'Cerrillos 123',
      comuna: 'Cerrillos',
    })).toBeTrue();
    expect(validarDatosCheckout({
      nombre: 'Pedro',
      apellido: 'Pérez',
      correo: 'correo-inválido',
      calle: 'Cerrillos 123',
      comuna: 'Cerrillos',
    })).toBeFalse();
  });

  it('renderiza los datos y comunica el producto al evento de agregar', () => {
    const onAddToCart = jasmine.createSpy('onAddToCart');
    const product = { id: 1, title: 'Combo Duo', price: 8500, stock: 4, category: 'Combos', image: '/combo.jpg' };

    act(() => root.render(
      <MemoryRouter>
        <ProductCard product={product} onAddToCart={onAddToCart} />
      </MemoryRouter>,
    ));
    expect(host.textContent).toContain('Combo Duo');
    expect(host.textContent).toContain('Stock disponible: 4');
    act(() => host.querySelector('button').click());
    expect(onAddToCart).toHaveBeenCalledWith(product);
    expect(host.textContent).toContain('Agregado');
  });

  it('renderiza el contador y permite cerrar sesión desde Navbar', () => {
    const onLogout = jasmine.createSpy('onLogout');

    act(() => root.render(
      <MemoryRouter>
        <Navbar cartCount={3} user={{ nombre: 'Ana', rol: 'CLIENTE' }} onLogout={onLogout} />
      </MemoryRouter>,
    ));
    expect(host.textContent).toContain('Carrito');
    expect(host.textContent).toContain('3');
    act(() => [...host.querySelectorAll('button')].find((button) => button.textContent.includes('Salir')).click());
    expect(onLogout).toHaveBeenCalled();
  });
});
