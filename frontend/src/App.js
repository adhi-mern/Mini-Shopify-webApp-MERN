import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Pages
import Login     from './pages/auth/Login';
import Register  from './pages/auth/Register';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts  from './pages/admin/Products';
import AdminOrders    from './pages/admin/Orders';
import Shop      from './pages/customer/Shop';
import CartPage  from './pages/customer/Cart';
import Checkout  from './pages/customer/Checkout';
import OrderHistory from './pages/customer/OrderHistory';

// Route Guards
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', color:'#888' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/shop'} />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/shop') : '/login'} />} />
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/products" element={<ProtectedRoute role="admin"><AdminProducts /></ProtectedRoute>} />
      <Route path="/admin/orders"   element={<ProtectedRoute role="admin"><AdminOrders /></ProtectedRoute>} />

      {/* Customer Routes */}
      <Route path="/shop"    element={<ProtectedRoute role="customer"><Shop /></ProtectedRoute>} />
      <Route path="/cart"    element={<ProtectedRoute role="customer"><CartPage /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute role="customer"><Checkout /></ProtectedRoute>} />
      <Route path="/orders"  element={<ProtectedRoute role="customer"><OrderHistory /></ProtectedRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background: '#1f1f1f', color: '#f0f0f0', border: '1px solid #2a2a2a' }
            }}
          />
          <AppRoutes />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
