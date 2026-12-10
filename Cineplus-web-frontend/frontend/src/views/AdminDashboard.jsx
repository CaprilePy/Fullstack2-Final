import { validarProducto } from '../utils/validaciones';
// AdminDashboard: Vista (página) de React
import { Row, Col } from 'react-bootstrap';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { orderApi } from '../services/orderApi';
import { productApi } from '../services/productApi';
import { userApi } from '../services/userApi';
import { authService } from '../services/authService';

const EMPTY_PRODUCT = { title: '', price: '', stock: '', category: 'Combos', image: '/img/comboduo.jpg' };
const SECTIONS = [
  ['productos', 'Productos'],
  ['categorias', 'Categorías'],
  ['usuarios', 'Usuarios'],
  ['boletas', 'Boletas'],
  ['reportes', 'Reportes'],
  ['perfil', 'Perfil'],
];

const formatCurrency = (value) => `$${Number(value || 0).toLocaleString('es-CL')}`;

export const AdminDashboard = ({ user, onLogout, onUserUpdated }) => {
  const navigate = useNavigate();
  const isAdmin = user?.rol === 'ADMIN';
  // Estado: products
  const [products, setProducts] = useState([]);
  // Estado: criticalProducts
  const [criticalProducts, setCriticalProducts] = useState([]);
  // Estado: orders
  const [orders, setOrders] = useState([]);
  // Estado: users
  const [users, setUsers] = useState([]);
  // Estado: newProduct
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  // Estado: editing
  const [editing, setEditing] = useState(null);
  // Estado: profile
  const [profile, setProfile] = useState({ nombre: user?.nombre || '', email: user?.email || '', password: '' });
  // Estado: activeSection
  const [activeSection, setActiveSection] = useState('productos');
  // Estado: selectedReceipt
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  // Estado: error
  const [error, setError] = useState('');
  // Estado: notice
  const [notice, setNotice] = useState('');
  // Estado: refreshKey
  const [refreshKey, setRefreshKey] = useState(0);

  // Función handleError: responde a una acción del usuario
  const handleError = useCallback((err) => {
    if (err.status === 401) {
      onLogout();
      navigate('/login');
      return;
    }
    setError(err.message);
  }, [onLogout, navigate]);

  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    Promise.all([productApi.getAll(), productApi.getCriticalStock(), orderApi.getAll(), userApi.getAll()])
      .then(([allProducts, critical, allOrders, allUsers]) => {
        if (!active) return;
        setProducts(allProducts);
        setCriticalProducts(critical);
        setOrders(allOrders);
        setUsers(allUsers);
      })
      .catch((err) => { if (active) handleError(err); });
    return () => { active = false; };
  }, [isAdmin, refreshKey, handleError]);

  const categories = useMemo(() => [...new Set(products.map((product) => product.category).filter(Boolean))], [products]);
  const paidOrders = orders.filter((order) => order.estado === 'PAGADO');
  const revenue = paidOrders.reduce((total, order) => total + Number(order.total || 0), 0);

  if (!isAdmin) return <Navigate to="/login" replace />;

  const reload = () => setRefreshKey((key) => key + 1);

  // Función handleCreate: responde a una acción del usuario
  const handleCreate = async (event) => {
    event.preventDefault();
    // Validación en JavaScript antes de llamar a la API
    const problema = validarProducto(newProduct);
    if (problema) return setError(problema);
    try {
      setError('');
      await productApi.create(newProduct);
      setNewProduct(EMPTY_PRODUCT);
      reload();
    } catch (err) {
      handleError(err);
    }
  };

  // Función handleDelete: responde a una acción del usuario
  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro de eliminar este producto?')) return;
    try {
      setError('');
      await productApi.delete(id);
      reload();
    } catch (err) {
      handleError(err);
    }
  };

  // Función handleSaveEdit: responde a una acción del usuario
  const handleSaveEdit = async (product) => {
    // Validación en JavaScript antes de llamar a la API
    const problema = validarProducto({ ...product, ...editing, title: product.title });
    if (problema) return setError(problema);
    try {
      setError('');
      await productApi.update(product.id, { ...product, price: editing.price, stock: editing.stock });
      setEditing(null);
      reload();
    } catch (err) {
      handleError(err);
    }
  };

  const showReceipt = async (order) => {
    try {
      setError('');
      setSelectedReceipt(await orderApi.getById(order.id));
    } catch (err) {
      handleError(err);
    }
  };

  // Función saveProfile: responde a una acción del usuario
  const saveProfile = async (event) => {
    event.preventDefault();
    try {
      setError('');
      const updatedUser = await authService.updateProfile(user.id, profile);
      setProfile({ nombre: updatedUser.nombre, email: updatedUser.email, password: '' });
      onUserUpdated(updatedUser);
      setNotice('Perfil actualizado.');
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div>
      <h1 className="fw-bold mb-4">Panel de Administración CinePlus</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      <nav className="d-flex flex-wrap gap-2 mb-4" aria-label="Secciones de administración">
        {SECTIONS.map(([id, label]) => (
          <button key={id} type="button" className={`btn ${activeSection === id ? 'btn-primary' : 'btn-outline-light'}`} onClick={() => { setActiveSection(id); setNotice(''); }}>
            {label}
          </button>
        ))}
      </nav>

      {activeSection === 'productos' && (
        <>
          <Row className="g-3 mb-4">
            <Col  xs={12} md={6}><div className="card p-3"><h2 className="h6">Total productos</h2><strong className="fs-3">{products.length}</strong></div></Col>
            <Col  xs={12} md={6}><div className="card p-3"><h2 className="h6">Stock crítico (≤ 5)</h2><strong className="fs-3">{criticalProducts.length}</strong></div></Col>
          </Row>
          <div className="card p-3 mb-4">
            <h2 className="h5 fw-bold mb-3">Agregar producto</h2>
            <form noValidate onSubmit={handleCreate} className="row g-3">
              <Col  xs={12} md={3}><input autoComplete="off" className="form-control" placeholder="Título" aria-label="Título del producto" value={newProduct.title} onChange={(event) => setNewProduct({ ...newProduct, title: event.target.value })} required /></Col>
              <Col  xs={12} md={2}><input autoComplete="off" className="form-control" type="number" min="1" placeholder="Precio" aria-label="Precio" value={newProduct.price} onChange={(event) => setNewProduct({ ...newProduct, price: event.target.value })} required /></Col>
              <Col  xs={12} md={2}><input autoComplete="off" className="form-control" type="number" min="0" placeholder="Stock" aria-label="Stock" value={newProduct.stock} onChange={(event) => setNewProduct({ ...newProduct, stock: event.target.value })} required /></Col>
              <Col  xs={12} md={3}>
                <select autoComplete="off" className="form-select" aria-label="Categoría" value={newProduct.category} onChange={(event) => setNewProduct({ ...newProduct, category: event.target.value })}>
                  {['Combos', 'Entradas', 'Merch'].map((category) => <option key={category}>{category}</option>)}
                </select>
              </Col>
              <Col  xs={12} md={2}><button type="submit" className="btn btn-success w-100">Guardar</button></Col>
            </form>
          </div>
          <div className="card p-3 mb-4">
            <h2 className="h5 fw-bold">Gestión de inventario</h2>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>Título</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead>
                <tbody>{products.map((product) => {
                  const isEditing = editing?.id === product.id;
                  return (
                    <tr key={product.id}>
                      <td>{product.title}</td>
                      <td>{product.category}</td>
                      <td>{isEditing ? <input autoComplete="off" aria-label={`Precio ${product.title}`} className="form-control" type="number" value={editing.price} onChange={(event) => setEditing({ ...editing, price: event.target.value })} /> : formatCurrency(product.price)}</td>
                      <td>{isEditing ? <input autoComplete="off" aria-label={`Stock ${product.title}`} className="form-control" type="number" value={editing.stock} onChange={(event) => setEditing({ ...editing, stock: event.target.value })} /> : product.stock}</td>
                      <td>{product.stock <= 5 ? 'Crítico' : 'Normal'}</td>
                      <td>{isEditing ? (
                        <><button type="button" className="btn btn-sm btn-success me-2" onClick={() => handleSaveEdit(product)}>Guardar</button><button type="button" className="btn btn-sm btn-outline-light" onClick={() => setEditing(null)}>Cancelar</button></>
                      ) : (
                        <><button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => setEditing({ id: product.id, price: product.price, stock: product.stock })}>Editar</button><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(product.id)}>Eliminar</button></>
                      )}</td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </div>
          <section className="card p-3">
            <h2 className="h5 fw-bold">Pedidos recientes</h2>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead>
                <tbody>{orders.slice(0, 10).map((order) => (
                  <tr key={order.id}><td>#{order.numero}</td><td>{order.nombre} {order.apellido}</td><td>{new Date(order.fecha).toLocaleDateString('es-CL')}</td><td>{formatCurrency(order.total)}</td><td>{order.estado}</td></tr>
                ))}</tbody>
              </table>
              {orders.length === 0 && <p className="text-muted mb-0">Todavía no hay pedidos.</p>}
            </div>
          </section>
        </>
      )}

      {activeSection === 'categorias' && (
        <section className="card p-3">
          <h2 className="h5 fw-bold">Categorías del catálogo</h2>
          <p className="text-muted">Las categorías se mantienen en el campo categoría de cada producto.</p>
          <div className="table-responsive"><table className="table"><thead><tr><th>Categoría</th><th>Productos</th><th>Unidades en stock</th></tr></thead>
            <tbody>{categories.map((category) => {
              const items = products.filter((product) => product.category === category);
              return <tr key={category}><td>{category}</td><td>{items.length}</td><td>{items.reduce((count, item) => count + Number(item.stock), 0)}</td></tr>;
            })}</tbody>
          </table></div>
          {categories.length === 0 && <p className="text-muted">No existen categorías en el catálogo.</p>}
        </section>
      )}

      {activeSection === 'usuarios' && (
        <section className="card p-3">
          <h2 className="h5 fw-bold">Usuarios e historial de compras</h2>
          <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Compras</th><th>Historial</th></tr></thead>
            <tbody>{users.map((customer) => {
              const history = orders.filter((order) => order.correo?.toLowerCase() === customer.email?.toLowerCase());
              return <tr key={customer.id}><td>{customer.nombre}</td><td>{customer.email}</td><td>{customer.rol}</td><td>{history.length}</td><td><details><summary>Ver pedidos</summary><ul className="mt-2">{history.map((order) => <li key={order.id}>#{order.numero} · {order.estado} · {formatCurrency(order.total)}</li>)}</ul>{history.length === 0 && <span className="text-muted">Sin compras registradas.</span>}</details></td></tr>;
            })}</tbody>
          </table></div>
          {users.length === 0 && <p className="text-muted">No hay usuarios registrados.</p>}
        </section>
      )}

      {activeSection === 'boletas' && (
        <section className="card p-3">
          <h2 className="h5 fw-bold">Boletas y pedidos</h2>
          <div className="table-responsive"><table className="table align-middle"><thead><tr><th>N°</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr></thead>
            <tbody>{orders.map((order) => <tr key={order.id}><td>#{order.numero}</td><td>{order.nombre} {order.apellido}</td><td>{new Date(order.fecha).toLocaleString('es-CL')}</td><td>{formatCurrency(order.total)}</td><td>{order.estado}</td><td><button type="button" className="btn btn-sm btn-outline-primary" onClick={() => showReceipt(order)}>Mostrar boleta</button></td></tr>)}</tbody>
          </table></div>
          {orders.length === 0 && <p className="text-muted">Todavía no hay boletas.</p>}
          {selectedReceipt && (
            <article className="card p-3 mt-3" aria-label={`Boleta ${selectedReceipt.numero}`}>
              <div className="d-flex justify-content-between align-items-start"><h3 className="h5">Boleta #{selectedReceipt.numero}</h3><button type="button" className="btn-close btn-close-white" aria-label="Cerrar boleta" onClick={() => setSelectedReceipt(null)} /></div>
              <p>{selectedReceipt.nombre} {selectedReceipt.apellido} · {selectedReceipt.correo}</p>
              <ul>{selectedReceipt.items.map((item) => <li key={item.productoId}>{item.cantidad} × {item.titulo} · {formatCurrency(item.subtotal)}</li>)}</ul>
              <strong>Total: {formatCurrency(selectedReceipt.total)} · {selectedReceipt.estado}</strong>
            </article>
          )}
        </section>
      )}

      {activeSection === 'reportes' && (
        <section>
          <h2 className="h4 mb-3">Reportes de ventas</h2>
          <Row className="g-3 mb-4">
            <Col  xs={12} md={4}><div className="card p-3"><h3 className="h6">Pedidos pagados</h3><strong className="fs-3">{paidOrders.length}</strong></div></Col>
            <Col  xs={12} md={4}><div className="card p-3"><h3 className="h6">Ingresos pagados</h3><strong className="fs-3">{formatCurrency(revenue)}</strong></div></Col>
            <Col  xs={12} md={4}><div className="card p-3"><h3 className="h6">Promedio por pedido</h3><strong className="fs-3">{formatCurrency(paidOrders.length ? revenue / paidOrders.length : 0)}</strong></div></Col>
          </Row>
          <div className="card p-3"><h3 className="h5">Detalle de pedidos</h3>
            <div className="table-responsive"><table className="table"><thead><tr><th>Fecha</th><th>N° pedido</th><th>Estado</th><th>Total</th></tr></thead><tbody>
              {orders.map((order) => <tr key={order.id}><td>{new Date(order.fecha).toLocaleDateString('es-CL')}</td><td>#{order.numero}</td><td>{order.estado}</td><td>{formatCurrency(order.total)}</td></tr>)}
            </tbody></table></div>
          </div>
        </section>
      )}

      {activeSection === 'perfil' && (
        <section className="card p-4">
          <h2 className="h5 fw-bold">Perfil de administrador</h2>
          <p className="text-muted">Actualiza tu nombre, correo y, opcionalmente, contraseña.</p>
          <form onSubmit={saveProfile} className="row g-3">
            <Col  xs={12} md={6}><label className="form-label" htmlFor="profile-name">Nombre</label><input autoComplete="name" placeholder="Tu nombre" id="profile-name" className="form-control" required value={profile.nombre} onChange={(event) => setProfile({ ...profile, nombre: event.target.value })} /></Col>
            <Col  xs={12} md={6}><label className="form-label" htmlFor="profile-email">Correo</label><input autoComplete="email" placeholder="nombre@correo.cl" id="profile-email" className="form-control" type="email" required value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} /></Col>
            <Col  xs={12} md={6}><label className="form-label" htmlFor="profile-password">Nueva contraseña (opcional)</label><input autoComplete="new-password" placeholder="Mínimo 6 caracteres" id="profile-password" className="form-control" type="password" minLength={6} value={profile.password} onChange={(event) => setProfile({ ...profile, password: event.target.value })} /></Col>
            <Col  xs={12}><button className="btn btn-primary" type="submit">Guardar perfil</button></Col>
          </form>
        </section>
      )}
    </div>
  );
};
