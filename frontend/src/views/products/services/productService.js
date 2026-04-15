// src/services/productService.js

const API = '/api/products';

export async function getCategoriesWithProducts() {
  const res = await fetch('/api/products/categories-with-products');
  return await res.json();
}