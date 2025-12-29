import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { routes } from '../utils/routes'
import { OrdersIcon, HistoryIcon, ReceiptIcon, UserIcon, PackageIcon, MailIcon, PhoneIcon, LogOutIcon, DownloadIcon, PendingIcon, PreparingIcon, ReadyIcon, CompletedIcon, LocationIcon, StoreIcon, TrashIcon } from '../components/Icons'
import ConfirmModal from '../components/ConfirmModal'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function CustomerDashboard() {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('profile')
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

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

  const handleDeleteAccount = async () => {
    if (!user?._id) return

    try {
      setDeleting(true)
      const response = await axios.delete(`${API_BASE_URL}/auth/account/${user._id}`)
      
      if (response.data.success) {
        // Clear all user data
        localStorage.removeItem('user')
        localStorage.removeItem('cart')
        localStorage.removeItem('currentOrder')
        // Redirect to home page
        window.location.href = `#/${routes.home}`
      } else {
        alert('Failed to delete account. Please try again.')
        setDeleting(false)
      }
    } catch (error) {
      console.error('Error deleting account:', error)
      alert('Error deleting account. Please try again.')
      setDeleting(false)
    }
  }

  // Fetch orders for the logged-in customer
  const fetchOrders = async (customerId) => {
    if (!customerId) return

    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/orders/customer/${customerId}`)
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

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      // Fetch orders for this customer
      if (parsedUser._id) {
        fetchOrders(parsedUser._id)
      }
    }

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash) {
        setActiveSection(hash)
      }
    }

    // Check initial hash
    handleHashChange()

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Listen for order updates (e.g., when a new order is placed)
  useEffect(() => {
    const handleOrderUpdate = () => {
      if (user?._id) {
        fetchOrders(user._id)
      }
    }

    window.addEventListener('orderPlaced', handleOrderUpdate)
    return () => window.removeEventListener('orderPlaced', handleOrderUpdate)
  }, [user])

  const handleNavClick = (section) => {
    setActiveSection(section)
    window.location.hash = section
  }

  // Helper function to get status display info
  const getStatusInfo = (status) => {
    const statusMap = {
      'pending': { 
        text: 'Pending', 
        class: 'status-pending', 
        icon: PendingIcon,
        progress: 20 
      },
      'preparing': { 
        text: 'Preparing', 
        class: 'status-preparing', 
        icon: PreparingIcon,
        progress: 40 
      },
      'ready': { 
        text: 'Ready', 
        class: 'status-ready', 
        icon: ReadyIcon,
        progress: 60 
      },
      'on-the-way': { 
        text: 'On The Way', 
        class: 'status-out', 
        icon: PackageIcon,
        progress: 80 
      },
      'delivered': { 
        text: 'Delivered', 
        class: 'status-delivered', 
        icon: CompletedIcon,
        progress: 100 
      },
      'cancelled': { 
        text: 'Cancelled', 
        class: 'status-cancelled', 
        icon: PackageIcon,
        progress: 0 
      }
    }
    return statusMap[status] || statusMap['pending']
  }

  // Helper function to format order items list
  const formatOrderItems = (items) => {
    return items.map(item => `${item.quantity}x ${item.name}`).join(', ')
  }

  // Helper function to format date and time
  const formatDateTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      })
    }
  }

  // Separate current orders from history
  const currentOrders = orders.filter(order => 
    ['pending', 'preparing', 'ready', 'on-the-way'].includes(order.status)
  )
  const orderHistory = orders.filter(order => 
    ['delivered', 'cancelled'].includes(order.status)
  )

  // Handle PDF download
  const handleDownloadReceipt = async (orderId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/receipts/${orderId}`, {
        responseType: 'blob'
      })
      
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `receipt-${orderId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading receipt:', error)
      alert('Failed to download receipt. Please try again.')
    }
  }

  // Format order ID for display
  const formatOrderId = (id) => {
    const idString = id?.toString() || ''
    // MongoDB ObjectIds are 24 chars, take last 8 for display
    const shortId = idString.length > 8 ? idString.slice(-8) : idString
    return `#NC-${shortId.toUpperCase()}`
  }

  return (
    <>
      <div className="dashboard modern-dashboard">
      <div className="sidebar modern-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-avatar">
            {user?.avatar ? (
              <img 
                src={user.avatar} 
                alt={user.name || 'User'} 
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <UserIcon />
            )}
          </div>
          <h3>{user?.name || 'My Account'}</h3>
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
              href="#profile" 
              className={activeSection === 'profile' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('profile')
                document.getElementById('profile')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><UserIcon /></span>
              <span>My Profile</span>
            </a>
          </li>
          <li>
            <a 
              href="#current-orders" 
              className={activeSection === 'current-orders' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('current-orders')
                document.getElementById('current-orders')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><OrdersIcon /></span>
              <span>Current Orders</span>
            </a>
          </li>
          <li>
            <a 
              href="#order-history" 
              className={activeSection === 'order-history' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('order-history')
                document.getElementById('order-history')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><HistoryIcon /></span>
              <span>Order History</span>
            </a>
          </li>
          <li>
            <a 
              href="#receipts" 
              className={activeSection === 'receipts' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('receipts')
                document.getElementById('receipts')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><ReceiptIcon /></span>
              <span>Receipts</span>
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
          <h1 className="page-title">My <span className="gradient-text">Dashboard</span></h1>
          <p className="dashboard-subtitle">Track your orders and manage your account</p>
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
                  <UserIcon style={{ width: '60px', height: '60px', color: 'white' }} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: '250px' }}>
                <h4 style={{ 
                  fontSize: '24px', 
                  margin: '0 0 15px 0',
                  color: 'var(--dark-brown)'
                }}>
                  {user?.name || 'Customer Name'}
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
                      {user?.role || 'customer'}
                    </span>
                  </div>
                  <div style={{ 
                    marginTop: '20px',
                    paddingTop: '20px',
                    borderTop: '1px solid rgba(0, 0, 0, 0.1)',
                    display: 'flex',
                    flexDirection: 'row',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}>
                    {/* Delete Account Button - Always visible */}
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(true)}
                      disabled={deleting}
                      className="profile-delete-btn"
                      style={{
                        padding: '12px 24px',
                        background: deleting ? '#ccc' : '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: deleting ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s ease',
                        fontFamily: "'Poppins', sans-serif",
                        opacity: deleting ? 0.6 : 1
                      }}
                      onMouseEnter={(e) => {
                        if (!deleting) {
                          e.target.style.background = '#c82333'
                          e.target.style.transform = 'translateY(-2px)'
                          e.target.style.boxShadow = '0 4px 12px rgba(220, 53, 69, 0.3)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!deleting) {
                          e.target.style.background = '#dc3545'
                          e.target.style.transform = 'translateY(0)'
                          e.target.style.boxShadow = 'none'
                        }
                      }}
                    >
                      <TrashIcon />
                      <span>{deleting ? 'Deleting...' : 'Delete Account'}</span>
                    </button>
                    {/* Logout Button - Only visible on mobile */}
                    <div className="profile-logout-container">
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
        </div>

        {/* Current Orders */}
        <div id="current-orders" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Current Orders</h3>
            {!loading && (
              <span className="card-badge">{currentOrders.length} Active</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : currentOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <PackageIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No active orders at the moment</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {currentOrders.map((order) => {
                const statusInfo = getStatusInfo(order.status)
                const StatusIcon = statusInfo.icon
                return (
                  <li key={order._id} className="order-item modern-order-item">
                    <div className="order-icon">
                      <StatusIcon />
                    </div>
                    <div className="order-details">
                      <h4>{formatOrderId(order._id)}</h4>
                      <p className="order-items">{formatOrderItems(order.items)}</p>
                      <div className="order-meta">
                        <span className="order-price">${order.totalPrice.toFixed(2)}</span>
                        <span className="order-time">Placed: {formatDateTime(order.createdAt)}</span>
                      </div>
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
                    <div className="order-actions">
                      <span className={`order-status ${statusInfo.class}`}>{statusInfo.text}</span>
                      <div className="status-bar">
                        <div className="status-progress" style={{ width: `${statusInfo.progress}%` }}></div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Order History */}
        <div id="order-history" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Order History</h3>
            {!loading && (
              <span className="card-badge">{orderHistory.length} Orders</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : orderHistory.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <HistoryIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No past orders</p>
            </div>
          ) : (
            <ul className="order-list modern-order-list">
              {orderHistory.map((order) => {
                const statusInfo = getStatusInfo(order.status)
                const StatusIcon = statusInfo.icon
                return (
                  <li key={order._id} className="order-item modern-order-item">
                    <div className="order-icon">
                      <StatusIcon />
                    </div>
                    <div className="order-details">
                      <h4>{formatOrderId(order._id)}</h4>
                      <p className="order-items">{formatOrderItems(order.items)}</p>
                      <div className="order-meta">
                        <span className="order-price">${order.totalPrice.toFixed(2)}</span>
                        <span className="order-time">{formatDateTime(order.createdAt)}</span>
                      </div>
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
                    <div className="order-actions">
                      <span className={`order-status ${statusInfo.class}`}>{statusInfo.text}</span>
                      <button
                        onClick={() => handleDownloadReceipt(order._id)}
                        style={{
                          marginTop: '8px',
                          padding: '8px 16px',
                          background: 'var(--orange-brown)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = '#FF6B35'
                          e.target.style.transform = 'translateY(-2px)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'var(--orange-brown)'
                          e.target.style.transform = 'translateY(0)'
                        }}
                      >
                        <DownloadIcon />
                        Receipt
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Receipts Section */}
        <div id="receipts" className="dashboard-card modern-dashboard-card">
          <div className="card-header">
            <h3>Receipts</h3>
            {!loading && (
              <span className="card-badge">{orders.length} Total Orders</span>
            )}
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading receipts...
            </div>
          ) : orders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <ReceiptIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No orders yet</p>
            </div>
          ) : (
            <div style={{ padding: '20px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
                gap: '16px' 
              }}>
                {orders.map((order) => {
                  const statusInfo = getStatusInfo(order.status)
                  return (
                    <div
                      key={order._id}
                      style={{
                        padding: '20px',
                        background: 'var(--white)',
                        borderRadius: '12px',
                        border: '1px solid rgba(0, 0, 0, 0.1)',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)'
                        e.currentTarget.style.transform = 'translateY(-2px)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = 'none'
                        e.currentTarget.style.transform = 'translateY(0)'
                      }}
                    >
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: '12px'
                      }}>
                        <h4 style={{ fontSize: '16px', color: 'var(--dark-brown)', margin: 0 }}>
                          {formatOrderId(order._id)}
                        </h4>
                        <span className={`order-status ${statusInfo.class}`} style={{ fontSize: '10px' }}>
                          {statusInfo.text}
                        </span>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <p style={{ fontSize: '13px', color: 'var(--text-light)', margin: '4px 0' }}>
                          {formatOrderItems(order.items)}
                        </p>
                        <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--dark-brown)', margin: '8px 0 0 0' }}>
                          ${order.totalPrice.toFixed(2)}
                        </p>
                        <p style={{ fontSize: '12px', color: 'var(--text-light)', margin: '4px 0 0 0' }}>
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDownloadReceipt(order._id)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: 'var(--orange-brown)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = '#FF6B35'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'var(--orange-brown)'
                        }}
                      >
                        <DownloadIcon />
                        Download Receipt
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    <ConfirmModal
      isOpen={showDeleteModal}
      onClose={() => setShowDeleteModal(false)}
      onConfirm={handleDeleteAccount}
      title="Delete Account"
      message="Are you sure you want to delete your account? This action cannot be undone. All your orders and data will be permanently removed."
      confirmText="Delete Account"
      cancelText="Cancel"
      confirmColor="#dc3545"
    />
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
      
      /* Hide logout button on desktop screens (logout available in sidebar) */
      @media (min-width: 768px) {
        .profile-logout-container {
          display: none !important;
        }
      }
      
      /* Show buttons on mobile screens */
      @media (max-width: 767px) {
        .profile-delete-btn {
          display: flex !important;
        }
        .profile-logout-container {
          display: flex !important;
        }
      }
    `}</style>
    </>
  )
}

export default CustomerDashboard

