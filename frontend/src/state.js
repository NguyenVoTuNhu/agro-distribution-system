const state = {
  user: null,
  cart: [],
  products: [],
  orders: [],
  inventory: [],
};

export default state;

export function loadUserFromStorage() {
  const saved = localStorage.getItem('agro_user');
  if (saved) {
    state.user = JSON.parse(saved);
  }
}

export function saveUserToStorage(user) {
  state.user = user;
  localStorage.setItem('agro_user', JSON.stringify(user));
}

export function clearUser() {
  state.user = null;
  localStorage.removeItem('agro_user');
}

export function addToCart(product) {
  const existing = state.cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
    return;
  }
  state.cart.push({ ...product, quantity: 1 });
}

export function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
}

export function clearCart() {
  state.cart = [];
}

export function setProducts(products) {
  state.products = products;
}

export function setOrders(orders) {
  state.orders = orders;
}

export function setInventory(items) {
  state.inventory = items;
}
