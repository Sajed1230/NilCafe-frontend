import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { routes } from '../utils/routes'
import { LocationIcon, DeliveryIconDashboard, CompletedIcon, TruckIcon, LogOutIcon, UserIcon, MailIcon, PhoneIcon, PackageIcon, CameraIcon } from '../components/Icons'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function DeliveryDashboard() {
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

      const updateData = {
        status: newStatus
      }

      // Set deliveryPersonId when starting delivery
      if (newStatus === 'on-the-way' && currentUser?._id) {
        updateData.deliveryPersonId = currentUser._id
      }

      const response = await axios.put(`${API_BASE_URL}/orders/${orderId}/status`, updateData)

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

  // Filter orders for delivery staff
  // Pending: All delivery orders that are not yet assigned (pending, preparing, or ready status)
  const pendingOrders = orders.filter(order => {
    if (order.orderType !== 'delivery') return false
    // Exclude cancelled orders
    if (order.status === 'cancelled') return false
    // Only show orders that are not yet assigned to any delivery person
    const deliveryPersonId = order.deliveryPersonId?._id || order.deliveryPersonId
    if (deliveryPersonId) return false
    // Show orders that are pending, preparing, or ready (not yet delivered)
    return ['pending', 'preparing', 'ready'].includes(order.status)
  })
  
  // Delivering: Orders on-the-way assigned to this delivery person
  const deliveringOrders = orders.filter(order => {
    if (order.status !== 'on-the-way' || order.orderType !== 'delivery') return false
    const deliveryPersonId = order.deliveryPersonId?._id || order.deliveryPersonId
    const userId = user?._id
    return deliveryPersonId?.toString() === userId?.toString()
  })
  
  // Completed: Delivered orders assigned to this delivery person
  const completedOrders = orders.filter(order => {
    if (order.status !== 'delivered' || order.orderType !== 'delivery') return false
    const deliveryPersonId = order.deliveryPersonId?._id || order.deliveryPersonId
    const userId = user?._id
    return deliveryPersonId?.toString() === userId?.toString()
  })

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
            <TruckIcon />
          </div>
          <h3>{user?.name || 'Delivery Staff'}</h3>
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
              <span className="sidebar-icon"><LocationIcon /></span>
              <span>Pending</span>
            </a>
          </li>
          <li>
            <a 
              href="#delivering" 
              className={activeSection === 'delivering' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('delivering')
                document.getElementById('delivering')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><DeliveryIconDashboard /></span>
              <span>Delivering</span>
            </a>
          </li>
          <li>
            <a 
              href="#completed" 
              className={activeSection === 'completed' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('completed')
                document.getElementById('completed')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><CompletedIcon /></span>
              <span>Completed</span>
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
          <h1 className="page-title">Delivery <span className="gradient-text">Dashboard</span></h1>
          <p className="dashboard-subtitle">Manage deliveries</p>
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
                  <TruckIcon style={{ width: '60px', height: '60px', color: 'white' }} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: '250px' }}>
                <h4 style={{ 
                  fontSize: '24px', 
                  margin: '0 0 15px 0',
                  color: 'var(--dark-brown)'
                }}>
                  {user?.name || 'Delivery Staff'}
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
                      {user?.role || 'delivery'}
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

        {/* Ready for Delivery */}
        <div id="pending" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Available for Delivery</h3>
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
              <LocationIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No orders available for delivery</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {pendingOrders.map((order) => (
                <li key={order._id} className="order-item modern-order-item">
                  <div className="order-icon">
                    <LocationIcon />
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
                        {order.customerId.phone && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                            <PhoneIcon style={{ width: '14px', height: '14px' }} />
                            <span>{order.customerId.phone}</span>
                          </div>
                        )}
                      </div>
                    )}
                    {order.deliveryAddress && (
                      <div style={{ marginTop: '12px', padding: '12px', background: 'var(--beige)', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '14px', fontWeight: '600', color: 'var(--dark-brown)', marginBottom: '4px' }}>
                          <LocationIcon style={{ width: '16px', height: '16px', marginTop: '2px', flexShrink: 0 }} />
                          <span>Delivery Address:</span>
                        </div>
                        <div style={{ marginLeft: '24px', fontSize: '13px', color: 'var(--text-color)', lineHeight: '1.5' }}>
                          {order.deliveryAddress}
                        </div>
                      </div>
                    )}
                    {order.doorPhoto && (
                      <div style={{ marginTop: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '600', color: 'var(--dark-brown)', marginBottom: '8px' }}>
                          <CameraIcon style={{ width: '16px', height: '16px' }} />
                          <span>Door Photo:</span>
                        </div>
                        <div style={{ 
                          marginTop: '8px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '2px solid var(--beige)',
                          maxWidth: '300px'
                        }}>
                          <img 
                            src={order.doorPhoto} 
                            alt="Door photo" 
                            style={{
                              width: '100%',
                              height: 'auto',
                              display: 'block',
                              cursor: 'pointer'
                            }}
                            onClick={() => {
                              // Open image in new window/tab for full size view
                              const newWindow = window.open('', '_blank')
                              newWindow.document.write(`<img src="${order.doorPhoto}" style="max-width: 100%; height: auto;" />`)
                            }}
                            title="Click to view full size"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="order-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                    <span className={`order-status ${order.status === 'ready' ? 'status-ready' : order.status === 'preparing' ? 'status-preparing' : 'status-pending'}`}>
                      {order.status === 'ready' ? 'Ready' : order.status === 'preparing' ? 'Preparing' : 'Pending'}
                    </span>
                    {order.status === 'ready' && (
                      <button 
                        className="btn btn-modern btn-primary"
                        onClick={() => updateOrderStatus(order._id, 'on-the-way')}
                        disabled={updatingStatus === order._id}
                        style={{
                          whiteSpace: 'nowrap',
                          opacity: updatingStatus === order._id ? 0.6 : 1,
                          cursor: updatingStatus === order._id ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {updatingStatus === order._id ? 'Starting...' : 'Start Delivery'}
                      </button>
                    )}
                    {order.status !== 'ready' && (
                      <div style={{ 
                        padding: '8px 16px', 
                        background: 'var(--beige)', 
                        borderRadius: '8px',
                        fontSize: '13px',
                        color: 'var(--text-color)',
                        fontWeight: '500'
                      }}>
                        Waiting for kitchen
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Currently Delivering */}
        <div id="delivering" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Currently Delivering</h3>
            {!loading && (
              <span className="card-badge">{deliveringOrders.length} Orders</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : deliveringOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <DeliveryIconDashboard style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No active deliveries</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {deliveringOrders.map((order) => (
                <li key={order._id} className="order-item modern-order-item">
                  <div className="order-icon">
                    <DeliveryIconDashboard />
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
                        {order.customerId.phone && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-light)' }}>
                            <PhoneIcon style={{ width: '14px', height: '14px' }} />
                            <span>{order.customerId.phone}</span>
                          </div>
                        )}
                      </div>
                    )}
                    {order.deliveryAddress && (
                      <div style={{ marginTop: '12px', padding: '12px', background: 'var(--beige)', borderRadius: '8px', border: '2px solid var(--orange-brown)' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '14px', fontWeight: '600', color: 'var(--dark-brown)', marginBottom: '4px' }}>
                          <LocationIcon style={{ width: '16px', height: '16px', marginTop: '2px', flexShrink: 0 }} />
                          <span>Delivery Address:</span>
                        </div>
                        <div style={{ marginLeft: '24px', fontSize: '13px', color: 'var(--text-color)', lineHeight: '1.5' }}>
                          {order.deliveryAddress}
                        </div>
                      </div>
                    )}
                    {order.doorPhoto && (
                      <div style={{ marginTop: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '600', color: 'var(--dark-brown)', marginBottom: '8px' }}>
                          <CameraIcon style={{ width: '16px', height: '16px' }} />
                          <span>Door Photo:</span>
                        </div>
                        <div style={{ 
                          marginTop: '8px',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '2px solid var(--orange-brown)',
                          maxWidth: '300px'
                        }}>
                          <img 
                            src={order.doorPhoto} 
                            alt="Door photo" 
                            style={{
                              width: '100%',
                              height: 'auto',
                              display: 'block',
                              cursor: 'pointer'
                            }}
                            onClick={() => {
                              // Open image in new window/tab for full size view
                              const newWindow = window.open('', '_blank')
                              newWindow.document.write(`<img src="${order.doorPhoto}" style="max-width: 100%; height: auto;" />`)
                            }}
                            title="Click to view full size"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="order-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                    <span className="order-status status-out">On The Way</span>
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
                      {updatingStatus === order._id ? 'Marking...' : 'Mark as Delivered'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Completed Deliveries */}
        <div id="completed" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Completed Deliveries</h3>
            {!loading && (
              <span className="card-badge">{completedOrders.length} Orders</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : completedOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <CompletedIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No completed deliveries</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {completedOrders.map((order) => (
                <li key={order._id} className="order-item modern-order-item">
                  <div className="order-icon">
                    <CompletedIcon />
                  </div>
                  <div className="order-details" style={{ flex: 1 }}>
                    <h4>{formatOrderId(order._id)}</h4>
                    <p className="order-items">{formatOrderItems(order.items)}</p>
                    <div className="order-meta">
                      <span className="order-price">${order.totalPrice.toFixed(2)}</span>
                      <span className="order-time">Delivered: {formatDateTime(order.updatedAt)}</span>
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
                    {order.deliveryAddress && (
                      <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-light)' }}>
                        <LocationIcon style={{ width: '14px', height: '14px', display: 'inline', marginRight: '6px' }} />
                        {order.deliveryAddress}
                      </div>
                    )}
                  </div>
                  <div className="order-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                    <span className="order-status status-delivered">Delivered</span>
                    <div style={{ 
                      padding: '8px 16px', 
                      background: 'var(--light-brown)', 
                      borderRadius: '8px',
                      fontSize: '13px',
                      color: 'var(--dark-brown)',
                      fontWeight: '600'
                    }}>
                      Completed
                    </div>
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

export default DeliveryDashboard

