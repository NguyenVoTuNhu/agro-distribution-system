import { Routes, Route } from 'react-router-dom';
import authRoutes from '../modules/auth/routes';
import dashboardRoutes from '../modules/dashboard/routes';
import productRoutes from '../modules/products/routes';
import inventoryRoutes from '../modules/inventory/routes';
import orderRoutes from '../modules/orders/routes';

export default function AppRoutes() {
  return (
    <Routes>
      {authRoutes}
      {dashboardRoutes}
      {productRoutes}
      {inventoryRoutes}
      {orderRoutes}
      <Route path="*" element={<div>Không tìm thấy trang</div>} />
    </Routes>
  );
}
