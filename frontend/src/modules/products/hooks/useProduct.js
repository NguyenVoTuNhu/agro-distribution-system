import { useEffect, useState } from 'react';
import { fetchProducts, fetchProductById } from '../api/product.api';

export function useProduct(productId) {
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetchProducts();
        setProducts(response.data || []);
      } catch {
        setProducts([]);
      }
      setLoading(false);
    }

    loadProducts();
  }, []);

  useEffect(() => {
    if (!productId) return;
    async function loadProduct() {
      try {
        const response = await fetchProductById(productId);
        setProduct(response.data);
      } catch {
        setProduct(null);
      }
    }

    loadProduct();
  }, [productId]);

  return { products, product, loading };
}
