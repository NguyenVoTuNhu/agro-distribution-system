import './styles.css';
import state, { loadUserFromStorage, setProducts, setOrders, setInventory, clearCart } from './state.js';
import { initRouter, renderRoute } from './router.js';
import { getProducts, getOrders, getInventory, createProduct, createInventory } from './api.js';

const sampleProducts = [
  { name: 'Gạo ST25', category: 'Nông sản', price: 120000, status: 'Còn hàng' },
  { name: 'Cam sành', category: 'Trái cây', price: 95000, status: 'Còn hàng' },
  { name: 'Chanh leo', category: 'Trái cây', price: 85000, status: 'Ít hàng' },
  { name: 'Đậu nành', category: 'Đạm thực vật', price: 60000, status: 'Hết hàng' },
];

const sampleInventory = [
  { name: 'Gạo ST25', location: 'Kho A', quantity: 1250, status: 'Đủ' },
  { name: 'Cam sành', location: 'Kho B', quantity: 380, status: 'Ít' },
  { name: 'Chanh leo', location: 'Kho A', quantity: 620, status: 'Đủ' },
  { name: 'Đậu nành', location: 'Kho C', quantity: 120, status: 'Thiếu' },
];

async function seedData() {
  if (!state.products.length) {
    await Promise.all(sampleProducts.map((product) => createProduct(product)));
  }
  if (!state.inventory.length) {
    await Promise.all(sampleInventory.map((item) => createInventory(item)));
  }
}

export async function refreshData() {
  const [products, orders, inventory] = await Promise.all([
    getProducts(),
    getOrders(),
    getInventory(),
  ]);

  setProducts(products);
  setOrders(orders);
  setInventory(inventory);

  if (!products.length || !inventory.length) {
    await seedData();
    const [reloadedProducts, reloadedOrders, reloadedInventory] = await Promise.all([
      getProducts(),
      getOrders(),
      getInventory(),
    ]);
    setProducts(reloadedProducts);
    setOrders(reloadedOrders);
    setInventory(reloadedInventory);
  }
}

export async function initApp() {
  loadUserFromStorage();
  await refreshData();
  await initRouter();
}

export function resetCart() {
  clearCart();
  renderRoute();
}
