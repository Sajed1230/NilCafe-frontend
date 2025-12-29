import { Navigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { routes } from '../utils/routes'

/**
 * Protected Route Component
 * Protects routes based on authentication and role
 */
function ProtectedRoute({ children, requiredRole = null, allowedRoles = null }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const location = useLocation()

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('user')
        setUser(null)
      }
    }
    setLoading(false)
  }, [])

  // Show loading state
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: 'var(--text-color)'
      }}>
        Loading...
      </div>
    )
  }

  // If no user, redirect to login
  if (!user) {
    return <Navigate to={`/${routes.login}`} state={{ from: location }} replace />
  }

  // Check role requirements
  if (requiredRole && user.role !== requiredRole) {
    // Redirect to appropriate dashboard based on role
    const roleRoutes = {
      admin: `/${routes.adminDashboard}`,
      staff: `/${routes.staffDashboard}`,
      delivery: `/${routes.deliveryDashboard}`,
      customer: `/${routes.customerDashboard}`
    }
    
    const redirectTo = roleRoutes[user.role] || `/${routes.home}`
    return <Navigate to={redirectTo} replace />
  }

  // Check if user has one of the allowed roles
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard
    const roleRoutes = {
      admin: `/${routes.adminDashboard}`,
      staff: `/${routes.staffDashboard}`,
      delivery: `/${routes.deliveryDashboard}`,
      customer: `/${routes.customerDashboard}`
    }
    
    const redirectTo = roleRoutes[user.role] || `/${routes.home}`
    return <Navigate to={redirectTo} replace />
  }

  // User is authenticated and authorized
  return children
}

export default ProtectedRoute


