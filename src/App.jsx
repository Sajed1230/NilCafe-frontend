import { HashRouter as Router, Routes, Route, Outlet } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Cart from './pages/Cart'
import Login from './pages/Login'
import OrderConfirmation from './pages/OrderConfirmation'
import CustomerDashboard from './pages/CustomerDashboard'
import StaffDashboard from './pages/StaffDashboard'
import DeliveryDashboard from './pages/DeliveryDashboard'
import AdminDashboard from './pages/AdminDashboard'
import { routes } from './utils/routes'

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route element={<Layout />}>
            {/* Public routes */}
            <Route path={`/${routes.home}`} element={<Home />} />
            <Route path={`/${routes.menu}`} element={<Menu />} />
            <Route path={`/${routes.cart}`} element={<Cart />} />
            <Route path={`/${routes.login}`} element={<Login />} />
            <Route path={`/${routes.orderConfirmation}`} element={<OrderConfirmation />} />
            
            {/* Protected routes - role-based access */}
            <Route 
              path={`/${routes.customerDashboard}`} 
              element={
                <ProtectedRoute requiredRole="customer">
                  <CustomerDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path={`/${routes.staffDashboard}`} 
              element={
                <ProtectedRoute allowedRoles={['staff', 'admin']}>
                  <StaffDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path={`/${routes.deliveryDashboard}`} 
              element={
                <ProtectedRoute allowedRoles={['delivery', 'admin']}>
                  <DeliveryDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path={`/${routes.adminDashboard}`} 
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            {/* Default route redirect */}
            <Route path="/" element={<Home />} />
          </Route>
        </Routes>
      </div>
    </Router>
  )
}

export default App

