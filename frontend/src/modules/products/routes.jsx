import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../../routes/ProtectedRoute';
import { MainLayout } from '../../components/layout/MainLayout';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import ProductCreate from './pages/ProductCreate';

const productRoutes = (
  <>
    <Route
      path="/products"
      element={
        <ProtectedRoute>
          <MainLayout>
            <ProductList />
          </MainLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/products/:id"
      element={
        <ProtectedRoute>
          <MainLayout>
            <ProductDetail />
          </MainLayout>
        </ProtectedRoute>
      }
    />
    <Route
      path="/products/new"
      element={
        <ProtectedRoute>
          <MainLayout>
            <ProductCreate />
          </MainLayout>
        </ProtectedRoute>
      }
    />
  </>
);

export default productRoutes;
