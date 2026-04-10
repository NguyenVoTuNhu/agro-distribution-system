import { useEffect, useState } from 'react';
import { fetchInventory } from '../api/inventory.api';

export function useInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInventory() {
      try {
        const response = await fetchInventory();
        setItems(response.data || []);
      } catch {
        setItems([]);
      }
      setLoading(false);
    }

    loadInventory();
  }, []);

  return { items, loading };
}
