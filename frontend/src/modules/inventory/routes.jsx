import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../../routes/ProtectedRoute';
import { MainLayout } from '../../components/layout/MainLayout';
import Inventory from './pages/Inventory';

const inventoryRoutes = (
  <Route
    path="/inventory"
    element={
      <ProtectedRoute>
        <MainLayout>
          <Inventory />
        </MainLayout>
      </ProtectedRoute>
    }
  />
);

export default inventoryRoutes;
