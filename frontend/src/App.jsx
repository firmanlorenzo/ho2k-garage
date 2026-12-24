import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { ProtectedRoute } from './components/UI'

// Public pages
import HomePage        from './pages/customer/HomePage'
import LoginPage       from './pages/LoginPage'
import RegisterPage    from './pages/RegisterPage'
import ProductsPage    from './pages/customer/ProductsPage'
import ProductDetail   from './pages/customer/ProductDetail'
import ServicesPage    from './pages/customer/ServicesPage'

// Customer pages
import CartPage        from './pages/customer/CartPage'
import CheckoutPage    from './pages/customer/CheckoutPage'
import OrdersPage      from './pages/customer/OrdersPage'
import BookingsPage    from './pages/customer/BookingsPage'

// Admin pages
import AdminLayout     from './pages/admin/AdminLayout'
import AdminDashboard  from './pages/admin/AdminDashboard'
import AdminProducts   from './pages/admin/AdminProducts'
import AdminServices   from './pages/admin/AdminServices'
import AdminOrders     from './pages/admin/AdminOrders'
import AdminBookings   from './pages/admin/AdminBookings'
import AdminSettings   from './pages/admin/AdminSettings'


export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* ── Public ── */}
          <Route path="/"            element={<HomePage />} />
          <Route path="/login"       element={<LoginPage />} />
          <Route path="/register"    element={<RegisterPage />} />
          <Route path="/products"    element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/services"    element={<ServicesPage />} />

          {/* ── Customer only ── */}
          <Route path="/cart" element={
            <ProtectedRoute roles={['customer']}><CartPage /></ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute roles={['customer']}><CheckoutPage /></ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute roles={['customer']}><OrdersPage /></ProtectedRoute>
          } />
          <Route path="/bookings" element={
            <ProtectedRoute roles={['customer']}><BookingsPage /></ProtectedRoute>
          } />

          {/* ── Admin / Mekanik ── */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin', 'mekanik']}><AdminLayout /></ProtectedRoute>
          }>
            <Route index          element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="orders"   element={<AdminOrders />} />
            <Route path="bookings" element={<AdminBookings />} />
              <Route path="settings" element={<AdminSettings />} />


          </Route>

          {/* ── 404 fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}
