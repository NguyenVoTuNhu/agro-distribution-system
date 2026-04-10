import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../../routes/ProtectedRoute';
import { MainLayout } from '../../components/layout/MainLayout';
import OrderList from './pages/OrderList';
import OrderDetail from './pages/OrderDetail';
import OrderHistory from './pages/OrderHistory';

const orderRoutes = (
  <>
    <Route
      path="/orders"
      element={
        <ProtectedRoute>
          <MainLayout>
            <OrderList />
          </MainLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/orders/history"
      element={
        <ProtectedRoute>
          <MainLayout>
            <OrderHistory />
          </MainLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/orders/:id"
      element={
        <ProtectedRoute>
          <MainLayout>
            <OrderDetail />
          </MainLayout>
        </ProtectedRoute>
      }
    />
  </>
);

export default orderRoutes;
