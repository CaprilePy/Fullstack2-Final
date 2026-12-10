// mockData: parte principal de la aplicación
export const initialProducts = [
  { 
    id: 1, 
    title: 'Combo Duo', 
    price: 12000, 
    category: 'Combos', 
    image: '/img/comboduo.jpg', 
    stock: 10 
  },
  { 
    id: 3, 
    title: 'Combo 3 Entradas', 
    price: 18000, 
    category: 'Combos', 
    image: '/img/combo3entradas.jpg', 
    stock: 3 // Stock crítico (<= 5) para cumplir con las pruebas requeridas
  }
];

