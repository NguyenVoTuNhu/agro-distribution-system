// state.js

const state = {
  user: null,
  products: [],
};

export default state;

const AUTH_USER_KEY = 'agro_auth_user';
const AUTH_TOKEN_KEY = 'agro_auth_token';

/* ================== USER ================== */

export function loadAuthFromStorage() {
  try {
    const userJson = localStorage.getItem(AUTH_USER_KEY);
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (userJson && token) {
      state.user = JSON.parse(userJson);
      console.log('👤 Loaded user from storage:', state.user);
    }
  } catch (err) {
    console.error('❌ loadAuthFromStorage error:', err);
    clearAuth();
  }
}

export function saveAuth(user, token) {
  state.user = user;

  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  localStorage.setItem(AUTH_TOKEN_KEY, token);

  console.log('💾 Saved auth');
}

export function clearAuth() {
  state.user = null;

  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_TOKEN_KEY);

  console.log('🧹 Cleared auth');
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

/* ================== PRODUCTS ================== */

export function setProducts(products) {
  if (!Array.isArray(products)) {
    console.warn('⚠️ setProducts received invalid data:', products);
    state.products = [];
    return;
  }

  state.products = products;

  console.log('📦 Products updated:', products);
}