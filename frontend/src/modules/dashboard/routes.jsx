import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../../routes/ProtectedRoute';
import { MainLayout } from '../../components/layout/MainLayout';
import Dashboard from './pages/Dashboard';

const dashboardRoutes = (
  <>
    <Route
      path="/dashboard"
      element={
        <ProtectedRoute>
          <MainLayout>
            <Dashboard />
          </MainLayout>
        </ProtectedRoute>
      }
    />
  </>
);

export default dashboardRoutes;
