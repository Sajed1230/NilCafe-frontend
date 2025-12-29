import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { UserIcon } from './Icons'
import { routes, getEncodedRoute, isRouteActive } from '../utils/routes'

function Header() {
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [cartCount, setCartCount] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActive = (path) => {
    const currentHash = location.hash || location.pathname
    return isRouteActive(currentHash, path) || location.pathname === path
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  // Close mobile menu on location change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location])

  // Load user from localStorage
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        setUser(JSON.parse(userData))
      } catch (error) {
        console.error('Error parsing user data:', error)
      }
    }

    // Listen for storage changes (when user logs in/out)
    const handleStorageChange = () => {
      const updatedUserData = localStorage.getItem('user')
      if (updatedUserData) {
        try {
          setUser(JSON.parse(updatedUserData))
        } catch (error) {
          setUser(null)
        }
      } else {
        setUser(null)
      }
    }

    window.addEventListener('storage', handleStorageChange)
    
    // Also check on location change (for same-tab login/logout)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [location])

  // Load cart count
  useEffect(() => {
    const updateCartCount = () => {
      const cart = localStorage.getItem('cart')
      if (cart) {
        try {
          const cartItems = JSON.parse(cart)
          const count = Array.isArray(cartItems) 
            ? cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0)
            : 0
          console.log('Header: Cart count updated to', count)
          setCartCount(count)
        } catch (error) {
          console.error('Header: Error parsing cart:', error)
          setCartCount(0)
        }
      } else {
        setCartCount(0)
      }
    }

    updateCartCount()
    
    // Update cart count when storage changes (from other tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'cart' || !e.key) {
        updateCartCount()
      }
    }

    // Update cart count when cart is updated in same tab
    const handleCartUpdated = () => {
      console.log('Header: Cart updated event received')
      updateCartCount()
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('cartUpdated', handleCartUpdated)
    
    // Check cart on location change
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('cartUpdated', handleCartUpdated)
    }
  }, [location])

  // Get dashboard route based on user role
  const getDashboardRoute = () => {
    if (!user) return `/${routes.customerDashboard}`
    const role = user.role || 'customer'
    if (role === 'admin') return `/${routes.adminDashboard}`
    if (role === 'staff') return `/${routes.staffDashboard}`
    if (role === 'delivery') return `/${routes.deliveryDashboard}`
    return `/${routes.customerDashboard}`
  }

  return (
    <header className="stylish-header">
      <div className="header-inner">
        <Link to={`/${routes.home}`} className="brand-logo">
          <span className="brand-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 13L8 7L12 9L16 7L18 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M6 13L2 11V17L6 19V13Z" fill="currentColor"/>
              <path d="M18 13L22 11V17L18 19V13Z" fill="currentColor"/>
              <path d="M6 13V19L12 21L18 19V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <span className="brand-name">Nile<span>Cafe</span></span>
        </Link>
        <nav className={`main-nav ${mobileMenuOpen ? 'active' : ''}`}>
          <Link to={`/${routes.home}`} className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={closeMobileMenu}>
            <span>Home</span>
          </Link>
          <Link to={`/${routes.menu}`} className={`nav-link ${isActive('/menu') ? 'active' : ''}`} onClick={closeMobileMenu}>
            <span>Menu</span>
          </Link>
          {user && (
            <Link to={`/${routes.cart}`} className={`nav-link cart-link ${isActive('/cart') ? 'active' : ''}`} onClick={closeMobileMenu}>
              <span>Cart</span>
              {cartCount > 0 && <span className="cart-counter">{cartCount}</span>}
            </Link>
          )}
          {user && (
            <Link to={getDashboardRoute()} className={`nav-link ${isActive(getDashboardRoute()) ? 'active' : ''}`} onClick={closeMobileMenu}>
              <span>Dashboard</span>
            </Link>
          )}
          {!user && (
            <Link to={`/${routes.login}`} className="login-link mobile-visible" onClick={closeMobileMenu}>Login</Link>
          )}
        </nav>
        {!user && (
          <Link to={`/${routes.login}`} className="login-link">Login</Link>
        )}
        <button className={`nav-toggle ${mobileMenuOpen ? 'active' : ''}`} onClick={toggleMobileMenu} aria-label="Menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  )
}

export default Header






