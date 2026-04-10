import { useEffect, useState } from 'react';
import { fetchOrders, fetchOrderById } from '../api/order.api';

export function useOrder(orderId) {
  const [orders, setOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetchOrders();
        setOrders(response.data || []);
      } catch {
        setOrders([]);
      }
      setLoading(false);
    }

    loadOrders();
  }, []);

  useEffect(() => {
    if (!orderId) return;
    async function loadOrder() {
      try {
        const response = await fetchOrderById(orderId);
        setOrder(response.data);
      } catch {
        setOrder(null);
      }
    }

    loadOrder();
  }, [orderId]);

  return { orders, order, loading };
}
