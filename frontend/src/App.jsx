
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { CartProvider } from './context/CartProvider';
import { AuthProvider } from './context/AuthProvider';
import MainLayout from './layouts/MainLayout';

import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import OrderConfirmation from './pages/OrderConfirmation';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import ProductList from './pages/ProductList';
import Orders from './pages/Orders';
import ProtectedRoute from './routes/ProtectedRoutes';
import GuestRoute from './routes/GuestRoutes';

function App() {
  return (
    <CartProvider>
      <AuthProvider>
        <BrowserRouter>
          <MainLayout>
            <Routes>
              {/* PUBLIC ROUTES */}
              <Route path="/" element={<Home />} />

              <Route
                path="/products/:id"
                element={<ProductDetail />}
              />

              <Route path="/cart" element={<Cart />} />

              <Route
                path="/order-confirmation"
                element={<OrderConfirmation />}
              />

              {/* GUEST ONLY ROUTES */}
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>

              {/* ADMIN ONLY ROUTES */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/products" element={<ProductList />} />
                <Route path="/admin/orders" element={<Orders />} />
              </Route>
            </Routes>
          </MainLayout>
        </BrowserRouter>
      </AuthProvider>
    </CartProvider>
  );
}

export default App;