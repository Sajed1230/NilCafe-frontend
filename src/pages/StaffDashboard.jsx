import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { routes } from '../utils/routes'
import { PendingIcon, PreparingIcon, ReadyIcon, ChefIcon, LogOutIcon, LocationIcon, StoreIcon, UserIcon, MailIcon, PhoneIcon } from '../components/Icons'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function StaffDashboard() {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('pending')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState(null)

  const handleLogoutClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    // Clear all user data
    localStorage.removeItem('user')
    localStorage.removeItem('cart')
    localStorage.removeItem('currentOrder')
    // Redirect to home page (this will reload the page)
    window.location.href = `#/${routes.home}`
  }

  // Fetch all orders from API
  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/orders/all`)
      if (response.data.success) {
        setOrders(response.data.orders || [])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingStatus(orderId)
      const userData = localStorage.getItem('user')
      const currentUser = userData ? JSON.parse(userData) : null

      const response = await axios.put(`${API_BASE_URL}/orders/${orderId}/status`, {
        status: newStatus,
        preparedBy: currentUser?._id || null
      })

      if (response.data.success) {
        // Refresh orders list
        await fetchOrders()
      } else {
        alert('Failed to update order status. Please try again.')
      }
    } catch (error) {
      console.error('Error updating order status:', error)
      alert('Error updating order status. Please try again.')
    } finally {
      setUpdatingStatus(null)
    }
  }

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }

    // Fetch orders on mount
    fetchOrders()

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash) {
        setActiveSection(hash)
      }
    }

    handleHashChange()
    window.addEventListener('hashchange', handleHashChange)
    
    // Refresh orders when visibility changes (user switches back to tab)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchOrders()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // Filter orders by status
  const pendingOrders = orders.filter(order => order.status === 'pending')
  const preparingOrders = orders.filter(order => order.status === 'preparing')
  const readyOrders = orders.filter(order => order.status === 'ready')

  // Helper functions
  const formatOrderItems = (items) => {
    return items.map(item => `${item.quantity}x ${item.name}`).join(', ')
  }

  const formatOrderId = (id) => {
    const idString = id?.toString() || ''
    const shortId = idString.length > 8 ? idString.slice(-8) : idString
    return `#NC-${shortId.toUpperCase()}`
  }

  const formatDateTime = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  const handleNavClick = (section) => {
    setActiveSection(section)
    window.location.hash = section
  }

  return (
    <>
      <div className="dashboard modern-dashboard">
      <div className="sidebar modern-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-avatar">
            <ChefIcon />
          </div>
          <h3>{user?.name || 'Kitchen Staff'}</h3>
          {user?.email && (
            <p style={{ 
              color: 'rgba(255, 255, 255, 0.7)', 
              fontSize: '14px', 
              margin: '5px 0 0 0' 
            }}>
              {user.email}
            </p>
          )}
        </div>
        <ul className="sidebar-menu modern-sidebar-menu">
          <li>
            <a 
              href="#pending" 
              className={activeSection === 'pending' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('pending')
                document.getElementById('pending')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><PendingIcon /></span>
              <span>Pending Orders</span>
            </a>
          </li>
          <li>
            <a 
              href="#preparing" 
              className={activeSection === 'preparing' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('preparing')
                document.getElementById('preparing')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><PreparingIcon /></span>
              <span>Preparing</span>
            </a>
          </li>
          <li>
            <a 
              href="#ready" 
              className={activeSection === 'ready' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('ready')
                document.getElementById('ready')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><ReadyIcon /></span>
              <span>Ready</span>
            </a>
          </li>
        </ul>
        <div className="sidebar-footer" style={{ 
          padding: '20px', 
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          marginTop: 'auto'
        }}>
          <button 
            type="button"
            onClick={handleLogoutClick}
            className="logout-btn"
            style={{
              width: '100%',
              padding: '12px 20px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '10px',
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: '15px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              transition: 'all 0.3s ease',
              fontFamily: "'Poppins', sans-serif",
              pointerEvents: 'auto'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <LogOutIcon />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="dashboard-content modern-dashboard-content">
        <div className="dashboard-header">
          <h1 className="page-title">Kitchen <span className="gradient-text">Dashboard</span></h1>
          <p className="dashboard-subtitle">Manage and prepare orders</p>
        </div>

        {/* Profile Section */}
        <div id="profile" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>My Profile</h3>
          </div>
          <div style={{ padding: '20px' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '30px',
              flexWrap: 'wrap'
            }}>
              <div style={{ 
                width: '120px', 
                height: '120px', 
                borderRadius: '50%',
                background: user?.avatar ? 'transparent' : 'linear-gradient(135deg, var(--orange-brown), #FF6B35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                boxShadow: '0 5px 20px rgba(216, 67, 21, 0.3)'
              }}>
                {user?.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt={user.name || 'User'} 
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <ChefIcon style={{ width: '60px', height: '60px', color: 'white' }} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: '250px' }}>
                <h4 style={{ 
                  fontSize: '24px', 
                  margin: '0 0 15px 0',
                  color: 'var(--dark-brown)'
                }}>
                  {user?.name || 'Staff Member'}
                </h4>
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '12px' 
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '10px',
                    color: 'var(--text-color)'
                  }}>
                    <MailIcon style={{ width: '18px', height: '18px' }} />
                    <span>{user?.email || 'No email provided'}</span>
                  </div>
                  {user?.phone && (
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px',
                      color: 'var(--text-color)'
                    }}>
                      <PhoneIcon style={{ width: '18px', height: '18px' }} />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '10px',
                    color: 'var(--text-color)'
                  }}>
                    <span style={{ 
                      padding: '4px 12px', 
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      textTransform: 'capitalize',
                      background: 'var(--light-brown)',
                      color: 'var(--dark-brown)'
                    }}>
                      {user?.role || 'staff'}
                    </span>
                  </div>
                  <div style={{ 
                    marginTop: '20px',
                    paddingTop: '20px',
                    borderTop: '1px solid rgba(0, 0, 0, 0.1)'
                  }} className="profile-logout-container">
                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="profile-logout-btn"
                      style={{
                        padding: '12px 24px',
                        background: 'var(--orange-brown)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s ease',
                        fontFamily: "'Poppins', sans-serif"
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#FF6B35'
                        e.target.style.transform = 'translateY(-2px)'
                        e.target.style.boxShadow = '0 4px 12px rgba(216, 67, 21, 0.3)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'var(--orange-brown)'
                        e.target.style.transform = 'translateY(0)'
                        e.target.style.boxShadow = 'none'
                      }}
                    >
                      <LogOutIcon />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Orders */}
        <div id="pending" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Pending Orders</h3>
            {!loading && (
              <span className="card-badge">{pendingOrders.length} Orders</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : pendingOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <PendingIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No pending orders</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {pendingOrders.map((order) => (
                <li key={order._id} className="order-item modern-order-item">
                  <div className="order-icon">
                    <PendingIcon />
                  </div>
                  <div className="order-details" style={{ flex: 1 }}>
                    <h4>{formatOrderId(order._id)}</h4>
                    <p className="order-items">{formatOrderItems(order.items)}</p>
                    <div className="order-meta">
                      <span className="order-price">${order.totalPrice.toFixed(2)}</span>
                      <span className="order-time">Placed: {formatDateTime(order.createdAt)}</span>
                    </div>
                    {order.customerId && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                          <UserIcon style={{ width: '14px', height: '14px' }} />
                          <span>{order.customerId.name || 'Customer'}</span>
                        </div>
                        {order.customerId.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                            <MailIcon style={{ width: '14px', height: '14px' }} />
                            <span>{order.customerId.email}</span>
                          </div>
                        )}
                      </div>
                    )}
                    {order.orderType === 'delivery' && order.deliveryAddress && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                        <LocationIcon style={{ width: '14px', height: '14px' }} />
                        <span>{order.deliveryAddress}</span>
                      </div>
                    )}
                    {order.orderType === 'restaurant' && order.tableNumber && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                        <StoreIcon style={{ width: '14px', height: '14px' }} />
                        <span>Table {order.tableNumber}</span>
                      </div>
                    )}
                  </div>
                  <div className="order-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                    <span className="order-status status-pending">Pending</span>
                    <button 
                      className="btn btn-modern btn-primary"
                      onClick={() => updateOrderStatus(order._id, 'preparing')}
                      disabled={updatingStatus === order._id}
                      style={{
                        whiteSpace: 'nowrap',
                        opacity: updatingStatus === order._id ? 0.6 : 1,
                        cursor: updatingStatus === order._id ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {updatingStatus === order._id ? 'Updating...' : 'Start Preparing'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Preparing Orders */}
        <div id="preparing" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Preparing Orders</h3>
            {!loading && (
              <span className="card-badge">{preparingOrders.length} Orders</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : preparingOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <PreparingIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No orders being prepared</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {preparingOrders.map((order) => (
                <li key={order._id} className="order-item modern-order-item">
                  <div className="order-icon">
                    <PreparingIcon />
                  </div>
                  <div className="order-details" style={{ flex: 1 }}>
                    <h4>{formatOrderId(order._id)}</h4>
                    <p className="order-items">{formatOrderItems(order.items)}</p>
                    <div className="order-meta">
                      <span className="order-price">${order.totalPrice.toFixed(2)}</span>
                      <span className="order-time">Started: {formatDateTime(order.updatedAt)}</span>
                    </div>
                    {order.customerId && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                          <UserIcon style={{ width: '14px', height: '14px' }} />
                          <span>{order.customerId.name || 'Customer'}</span>
                        </div>
                        {order.customerId.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                            <MailIcon style={{ width: '14px', height: '14px' }} />
                            <span>{order.customerId.email}</span>
                          </div>
                        )}
                      </div>
                    )}
                    {order.orderType === 'delivery' && order.deliveryAddress && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                        <LocationIcon style={{ width: '14px', height: '14px' }} />
                        <span>{order.deliveryAddress}</span>
                      </div>
                    )}
                    {order.orderType === 'restaurant' && order.tableNumber && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                        <StoreIcon style={{ width: '14px', height: '14px' }} />
                        <span>Table {order.tableNumber}</span>
                      </div>
                    )}
                  </div>
                  <div className="order-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                    <span className="order-status status-preparing">Preparing</span>
                    <button 
                      className="btn btn-modern btn-primary"
                      onClick={() => updateOrderStatus(order._id, 'ready')}
                      disabled={updatingStatus === order._id}
                      style={{
                        whiteSpace: 'nowrap',
                        opacity: updatingStatus === order._id ? 0.6 : 1,
                        cursor: updatingStatus === order._id ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {updatingStatus === order._id ? 'Updating...' : 'Mark as Ready'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Ready Orders */}
        <div id="ready" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Ready Orders</h3>
            {!loading && (
              <span className="card-badge">{readyOrders.length} Orders</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : readyOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <ReadyIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No ready orders</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {readyOrders.map((order) => (
                <li key={order._id} className="order-item modern-order-item">
                  <div className="order-icon">
                    <ReadyIcon />
                  </div>
                  <div className="order-details" style={{ flex: 1 }}>
                    <h4>{formatOrderId(order._id)}</h4>
                    <p className="order-items">{formatOrderItems(order.items)}</p>
                    <div className="order-meta">
                      <span className="order-price">${order.totalPrice.toFixed(2)}</span>
                      <span className="order-time">Ready: {formatDateTime(order.updatedAt)}</span>
                    </div>
                    {order.customerId && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                          <UserIcon style={{ width: '14px', height: '14px' }} />
                          <span>{order.customerId.name || 'Customer'}</span>
                        </div>
                        {order.customerId.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                            <MailIcon style={{ width: '14px', height: '14px' }} />
                            <span>{order.customerId.email}</span>
                          </div>
                        )}
                      </div>
                    )}
                    {order.orderType === 'delivery' && order.deliveryAddress && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                        <LocationIcon style={{ width: '14px', height: '14px' }} />
                        <span>{order.deliveryAddress}</span>
                      </div>
                    )}
                    {order.orderType === 'restaurant' && order.tableNumber && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                        <StoreIcon style={{ width: '14px', height: '14px' }} />
                        <span>Table {order.tableNumber}</span>
                      </div>
                    )}
                  </div>
                  <div className="order-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                    <span className="order-status status-ready">Ready</span>
                    {order.orderType === 'restaurant' ? (
                      <button 
                        className="btn btn-modern btn-primary"
                        onClick={() => updateOrderStatus(order._id, 'delivered')}
                        disabled={updatingStatus === order._id}
                        style={{
                          whiteSpace: 'nowrap',
                          opacity: updatingStatus === order._id ? 0.6 : 1,
                          cursor: updatingStatus === order._id ? 'not-allowed' : 'pointer',
                          background: 'var(--orange-brown)'
                        }}
                      >
                        {updatingStatus === order._id ? 'Completing...' : 'Mark as Complete'}
                      </button>
                    ) : (
                      <div style={{ 
                        padding: '8px 16px', 
                        background: 'var(--light-brown)', 
                        borderRadius: '8px',
                        fontSize: '13px',
                        color: 'var(--dark-brown)',
                        fontWeight: '600'
                      }}>
                        Waiting for delivery
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
    <style>{`
      /* Hide sidebar on mobile screens */
      @media (max-width: 767px) {
        .sidebar.modern-sidebar {
          display: none !important;
        }
        .dashboard.modern-dashboard {
          flex-direction: column !important;
        }
        .dashboard-content.modern-dashboard-content {
          width: 100% !important;
          margin-left: 0 !important;
        }
      }
      
      /* Hide logout button on desktop screens */
      @media (min-width: 768px) {
        .profile-logout-container {
          display: none !important;
        }
      }
      
      /* Show logout button on mobile screens */
      @media (max-width: 767px) {
        .profile-logout-container {
          display: block !important;
        }
      }
    `}</style>
    </>
  )
}

export default StaffDashboard

