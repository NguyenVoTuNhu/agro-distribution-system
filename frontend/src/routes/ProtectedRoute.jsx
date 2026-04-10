import { Navigate } from 'react-router-dom';

export function ProtectedRoute({ isAllowed, redirectPath = '/login', children }) {
  const hasToken = typeof isAllowed === 'boolean' ? isAllowed : Boolean(localStorage.getItem('token'));

  if (!hasToken) {
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}
