import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.getProfile().then((response) => {
      setUser(response.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return { user, loading };
}
