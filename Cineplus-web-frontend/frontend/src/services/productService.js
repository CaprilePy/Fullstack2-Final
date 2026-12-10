// productService: Servicio: lógica de negocio
import { initialProducts } from '../data/mockData.js';

const STORAGE_KEY = 'cineplus_products';

const initStorage = () => {
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProducts));
  }
};

export const productService = {
  // READ - Obtener todos los productos
  getAll: () => {
    initStorage();
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  },

  // READ - Obtener por ID
  getById: (id) => {
    return productService.getAll().find(p => p.id === parseInt(id));
  },

  // CREATE - Crear nuevo producto
  create: (newProduct) => {
    const products = productService.getAll();
    const item = { 
      ...newProduct, 
      id: Date.now(), 
      stock: parseInt(newProduct.stock) || 0,
      price: parseFloat(newProduct.price) || 0
    };
    products.push(item);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return item;
  },

  // UPDATE - Actualizar producto
  update: (id, updatedData) => {
    let products = productService.getAll();
    products = products.map(p => p.id === parseInt(id) ? { ...p, ...updatedData } : p);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return products.find(p => p.id === parseInt(id));
  },

  // DELETE - Eliminar producto
  delete: (id) => {
    const products = productService.getAll().filter(p => p.id !== parseInt(id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return true;
  },

  // READ - Obtener productos con Stock Crítico (<= 5)
  getCriticalStock: () => {
    return productService.getAll().filter(p => p.stock <= 5);
  }
};