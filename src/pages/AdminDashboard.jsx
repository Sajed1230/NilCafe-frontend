import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { routes } from '../utils/routes'
import { 
  OverviewIcon, 
  ProductsIcon, 
  CustomersIcon, 
  CrownIcon,
  OrdersIcon,
  PendingIcon,
  PreparingIcon,
  ReadyIcon,
  CompletedIcon,
  UsersIcon,
  EditIcon,
  TrashIcon,
  LogInIcon,
  UserIcon,
  MailIcon,
  PhoneIcon,
  PlusIcon,
  LogOutIcon
} from '../components/Icons'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function AdminDashboard() {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('overview')
  const [accounts, setAccounts] = useState([])
  const [editingAccount, setEditingAccount] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createFormData, setCreateFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'staff'
  })
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState('')
  const [loadingAccounts, setLoadingAccounts] = useState(true)
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [updatingOrderStatus, setUpdatingOrderStatus] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [updatingProductAvailability, setUpdatingProductAvailability] = useState(null)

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

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash) {
        setActiveSection(hash)
      }
    }

    handleHashChange()
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Fetch accounts from database
  const fetchAccounts = async () => {
    setLoadingAccounts(true)
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/admin/accounts`)
      console.log('Fetched accounts response:', response.data)
      
      if (response.data.success && response.data.accounts) {
        console.log(`✅ Received ${response.data.accounts.length} total accounts from database`)
        
        // Map all accounts to the expected format
        const formattedAccounts = response.data.accounts.map(account => {
          // Handle MongoDB ObjectId - convert to string
          let accountId = account._id
          if (accountId && typeof accountId === 'object' && accountId.toString) {
            accountId = accountId.toString()
          } else if (accountId && typeof accountId !== 'string') {
            accountId = String(accountId)
          }
          
          // Handle date formatting
          let createdAtDate = ''
          if (account.createdAt) {
            try {
              const date = new Date(account.createdAt)
              if (!isNaN(date.getTime())) {
                createdAtDate = date.toISOString().split('T')[0]
              } else {
                createdAtDate = new Date().toISOString().split('T')[0]
              }
            } catch (e) {
              createdAtDate = new Date().toISOString().split('T')[0]
            }
          } else {
            createdAtDate = new Date().toISOString().split('T')[0]
          }
          
          return {
            id: accountId,
            name: account.name || 'Unknown',
            email: account.email || 'No email',
            role: account.role || 'customer',
            createdAt: createdAtDate
          }
        })
        
        console.log(`✅ Formatted ${formattedAccounts.length} accounts`)
        
        // Filter to show only staff, delivery, and admin (exclude customer) on frontend
        const filteredAccounts = formattedAccounts.filter(acc => {
          return acc.role === 'staff' || acc.role === 'delivery' || acc.role === 'admin'
        })
        
        console.log(`✅ Filtered to ${filteredAccounts.length} staff/delivery/admin accounts`)
        setAccounts(filteredAccounts)
      } else {
        console.warn('No accounts found in response:', response.data)
        setAccounts([])
      }
    } catch (err) {
      console.error('Error fetching accounts:', err)
      setCreateError('Failed to load accounts from database. Check console for details.')
      setAccounts([])
    } finally {
      setLoadingAccounts(false)
    }
  }

  // Fetch orders from API
  const fetchOrders = async () => {
    try {
      setLoadingOrders(true)
      const response = await axios.get(`${API_BASE_URL}/orders/all`)
      if (response.data.success) {
        setOrders(response.data.orders || [])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      setOrders([])
    } finally {
      setLoadingOrders(false)
    }
  }

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingOrderStatus(orderId)
      const response = await axios.put(`${API_BASE_URL}/orders/${orderId}/status`, {
        status: newStatus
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
      setUpdatingOrderStatus(null)
    }
  }

  // Fetch products from API
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true)
      // Use the same endpoint as Menu component - it returns all products
      const url = `${API_BASE_URL.replace('/api', '')}/products/api`
      console.log('Fetching products from:', url)
      const response = await axios.get(url)
      
      console.log('Products API response:', response.data)
      console.log('Response status:', response.status)
      
      if (response.data && response.data.success && Array.isArray(response.data.products)) {
        const productsData = response.data.products || []
        console.log('Setting products:', productsData.length, 'products')
        if (productsData.length > 0) {
          console.log('Sample product:', productsData[0])
        }
        setProducts(productsData)
      } else {
        console.error('Unexpected API response format:', response.data)
        setProducts([])
      }
    } catch (error) {
      console.error('Error fetching products:', error)
      console.error('Error details:', error.response?.data)
      console.error('Error status:', error.response?.status)
      console.error('Full error:', error)
      setProducts([])
    } finally {
      setLoadingProducts(false)
    }
  }

  // Toggle product availability
  const toggleProductAvailability = async (productId, currentAvailability) => {
    try {
      setUpdatingProductAvailability(productId)
      const newAvailability = !currentAvailability
      
      const response = await axios.put(`${API_BASE_URL.replace('/api', '')}/products/api/${productId}/availability`, {
        isAvailable: newAvailability
      })

      if (response.data.success) {
        // Refresh products list
        await fetchProducts()
      } else {
        alert('Failed to update product availability. Please try again.')
      }
    } catch (error) {
      console.error('Error updating product availability:', error)
      alert('Error updating product availability. Please try again.')
    } finally {
      setUpdatingProductAvailability(null)
    }
  }

  // Fetch accounts, orders, and products on component mount
  useEffect(() => {
    fetchAccounts()
    fetchOrders()
    fetchProducts()
  }, [])

  // Helper functions for orders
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

  // Calculate stats from orders
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const todayOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt)
    orderDate.setHours(0, 0, 0, 0)
    return orderDate.getTime() === today.getTime()
  })

  const totalSales = todayOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0)
  const totalOrders = todayOrders.length
  const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0

  const pendingCount = orders.filter(o => o.status === 'pending').length
  const preparingCount = orders.filter(o => o.status === 'preparing').length
  const readyCount = orders.filter(o => o.status === 'ready').length
  const deliveredCount = orders.filter(o => o.status === 'delivered' && new Date(o.createdAt).toDateString() === today.toDateString()).length

  // Calculate sales by order type (all orders)
  const deliveryOrders = orders.filter(order => order.orderType === 'delivery')
  const restaurantOrders = orders.filter(order => order.orderType === 'restaurant')
  
  const deliverySales = deliveryOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0)
  const restaurantSales = restaurantOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0)
  const totalAllSales = deliverySales + restaurantSales
  
  const deliveryPercentage = totalAllSales > 0 ? ((deliverySales / totalAllSales) * 100).toFixed(1) : '0.0'
  const restaurantPercentage = totalAllSales > 0 ? ((restaurantSales / totalAllSales) * 100).toFixed(1) : '0.0'

  // Calculate customer insights
  const customerStats = orders.reduce((acc, order) => {
    const customerId = order.customerId?._id || order.customerId
    if (!customerId) return acc
    
    const customerIdStr = customerId.toString()
    
    if (!acc[customerIdStr]) {
      acc[customerIdStr] = {
        id: customerIdStr,
        name: order.customerId?.name || 'Unknown',
        email: order.customerId?.email || '',
        phone: order.customerId?.phone || '',
        orders: [],
        totalSpent: 0,
        firstOrderDate: new Date(order.createdAt)
      }
    }
    
    acc[customerIdStr].orders.push(order)
    acc[customerIdStr].totalSpent += order.totalPrice || 0
    
    const orderDate = new Date(order.createdAt)
    if (orderDate < acc[customerIdStr].firstOrderDate) {
      acc[customerIdStr].firstOrderDate = orderDate
    }
    
    return acc
  }, {})

  const customerList = Object.values(customerStats)
  const totalCustomers = customerList.length
  const repeatCustomers = customerList.filter(c => c.orders.length > 1).length
  const repeatCustomerPercentage = totalCustomers > 0 ? ((repeatCustomers / totalCustomers) * 100).toFixed(1) : '0.0'
  
  // Calculate new customers (this week)
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const newCustomersThisWeek = customerList.filter(c => c.firstOrderDate >= oneWeekAgo).length
  
  // Calculate new customers (this month)
  const oneMonthAgo = new Date()
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
  const newCustomersThisMonth = customerList.filter(c => c.firstOrderDate >= oneMonthAgo).length
  
  // Calculate average orders per customer
  const avgOrdersPerCustomer = totalCustomers > 0 ? (orders.length / totalCustomers).toFixed(1) : '0.0'
  
  // Get recent customers (sorted by most recent order)
  const recentCustomers = customerList
    .map(customer => {
      const lastOrder = customer.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
      return {
        ...customer,
        lastOrderDate: lastOrder ? new Date(lastOrder.createdAt) : customer.firstOrderDate
      }
    })
    .sort((a, b) => b.lastOrderDate - a.lastOrderDate)
    .slice(0, 5) // Top 5 recent customers

  // Calculate popular product combinations
  const productCombinations = {}
  const productIdToName = {}
  
  // Create product ID to name mapping
  products.forEach(product => {
    productIdToName[product._id] = product.name
  })
  
  // Process all orders to find product pairs
  orders.forEach(order => {
    if (!order.items || order.items.length < 2) return
    
    const itemIds = order.items.map(item => {
      const productId = item.productId?._id || item.productId || item.id
      return productId?.toString()
    }).filter(Boolean)
    
    // Generate all pairs of products in this order
    for (let i = 0; i < itemIds.length; i++) {
      for (let j = i + 1; j < itemIds.length; j++) {
        const pair = [itemIds[i], itemIds[j]].sort().join('|')
        
        if (!productCombinations[pair]) {
          productCombinations[pair] = {
            product1Id: itemIds[i],
            product2Id: itemIds[j],
            product1Name: productIdToName[itemIds[i]] || 'Unknown',
            product2Name: productIdToName[itemIds[j]] || 'Unknown',
            frequency: 0,
            revenue: 0,
            orders: []
          }
        }
        
        productCombinations[pair].frequency++
        productCombinations[pair].revenue += order.totalPrice || 0
        productCombinations[pair].orders.push(order._id)
      }
    }
  })
  
  // Convert to array, sort by frequency, and get top 6
  const topCombinations = Object.values(productCombinations)
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 6)
  
  // Calculate percentage of orders for each combination
  const totalOrdersWithMultipleItems = orders.filter(o => o.items && o.items.length >= 2).length
  const topCombinationsWithStats = topCombinations.map((combo, index) => ({
    ...combo,
    rank: index + 1,
    percentage: totalOrdersWithMultipleItems > 0 
      ? ((combo.frequency / totalOrdersWithMultipleItems) * 100).toFixed(1) 
      : '0.0'
  }))
  
  // Helper function to get emoji for product category
  const getProductEmoji = (productName) => {
    const name = productName.toLowerCase()
    if (name.includes('coffee') || name.includes('latte') || name.includes('cappuccino') || name.includes('espresso')) return '☕'
    if (name.includes('tea')) return '🍵'
    if (name.includes('juice')) return '🧃'
    if (name.includes('croissant')) return '🥐'
    if (name.includes('muffin')) return '🧁'
    if (name.includes('cake')) return '🍰'
    if (name.includes('cookie')) return '🍪'
    if (name.includes('snack')) return '🥨'
    return '☕' // Default
  }

  // Filter orders by status
  const filteredOrders = statusFilter === 'all' 
    ? orders 
    : orders.filter(order => order.status === statusFilter)

  // Group products by category
  const productsByCategory = products.reduce((acc, product) => {
    if (!product || !product.category) {
      console.warn('Product missing category:', product)
      return acc
    }
    const category = product.category
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(product)
    return acc
  }, {})
  
  console.log('Products by category:', productsByCategory, 'Total products:', products.length)

  const handleNavClick = (section) => {
    setActiveSection(section)
    window.location.hash = section
  }

  const handleSignInAs = (account) => {
    // Navigate to the appropriate dashboard based on role
    if (account.role === 'staff') {
      navigate(`/${routes.staffDashboard}`)
    } else if (account.role === 'delivery') {
      navigate(`/${routes.deliveryDashboard}`)
    } else if (account.role === 'customer') {
      navigate(`/${routes.customerDashboard}`)
    } else if (account.role === 'admin') {
      navigate(`/${routes.adminDashboard}`)
    }
  }

  const handleDeleteAccount = async (accountId) => {
    if (!accountId) {
      console.error('Missing accountId for deletion')
      return
    }

    try {
      const url = `${API_BASE_URL}/auth/admin/accounts/${accountId}`
      console.log('Deleting account - URL:', url, 'AccountId:', accountId)
      
      const response = await axios.delete(url, {
        headers: {
          'Content-Type': 'application/json',
        }
      })

      console.log('Delete response:', response.data)

      if (response.data.success) {
        // Remove from local state immediately
        setAccounts(accounts.filter(acc => acc.id !== accountId))
        setDeleteConfirm(null)
        
        // Refresh from database to ensure consistency
        await fetchAccounts()
      }
    } catch (err) {
      console.error('Error deleting account:', err)
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        url: err.config?.url
      })
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete account'
      alert(`Error: ${errorMessage}. Please restart the backend server if you see a 404 error.`)
      setDeleteConfirm(null)
      // Refresh to get correct state
      await fetchAccounts()
    }
  }

  const handleModifyRole = async (accountId, newRole) => {
    if (!accountId || !newRole) {
      console.error('Missing accountId or newRole:', { accountId, newRole })
      return
    }

    try {
      const url = `${API_BASE_URL}/auth/admin/accounts/${accountId}/role`
      console.log('Updating role - URL:', url, 'Role:', newRole, 'AccountId:', accountId)
      
      // Update role in database
      const response = await axios.put(
        url,
        { role: newRole },
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      )

      console.log('Role update response:', response.data)

      if (response.data.success) {
        // Update local state immediately for better UX
        setAccounts(accounts.map(acc => 
          acc.id === accountId ? { ...acc, role: newRole } : acc
        ))
        setEditingAccount(null)
        
        // Refresh from database to ensure consistency
        await fetchAccounts()
      }
    } catch (err) {
      console.error('Error updating role:', err)
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        url: err.config?.url
      })
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update role'
      alert(`Error: ${errorMessage}. Please restart the backend server if you see a 404 error.`)
      // Refresh to get correct state
      await fetchAccounts()
    }
  }

  const getRoleBadgeClass = (role) => {
    switch(role) {
      case 'admin': return 'role-badge admin'
      case 'staff': return 'role-badge staff'
      case 'delivery': return 'role-badge delivery'
      case 'customer': return 'role-badge customer'
      default: return 'role-badge'
    }
  }

  const handleCreateInputChange = (e) => {
    const { name, value } = e.target
    setCreateFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setCreateError('')
  }

  const handleCreateAccount = async (e) => {
    e.preventDefault()
    setCreateError('')
    setCreateLoading(true)

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/admin/create`, createFormData, {
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (response.data.success && response.data.user) {
        // Reset form and close
        setCreateFormData({
          name: '',
          email: '',
          phone: '',
          role: 'staff'
        })
        setShowCreateForm(false)
        setCreateError('')
        
        // Refresh accounts list from database to show all staff accounts
        await fetchAccounts()
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred. Please try again.'
      setCreateError(errorMessage)
      console.error('Create account error:', err)
    } finally {
      setCreateLoading(false)
    }
  }

  return (
    <>
      <div className="dashboard modern-dashboard">
      <div className="sidebar modern-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-avatar">
            <CrownIcon />
          </div>
          <h3>Admin Panel</h3>
        </div>
        <ul className="sidebar-menu modern-sidebar-menu">
          <li>
            <a 
              href="#overview" 
              className={activeSection === 'overview' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('overview')
                document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><OverviewIcon /></span>
              <span>Overview</span>
            </a>
          </li>
          <li>
            <a 
              href="#products" 
              className={activeSection === 'products' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('products')
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><ProductsIcon /></span>
              <span>Products</span>
            </a>
          </li>
          <li>
            <a 
              href="#orders" 
              className={activeSection === 'orders' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('orders')
                document.getElementById('orders')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><OrdersIcon /></span>
              <span>Orders Management</span>
            </a>
          </li>
          <li>
            <a 
              href="#customers" 
              className={activeSection === 'customers' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('customers')
                document.getElementById('customers')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><CustomersIcon /></span>
              <span>Customer Insights</span>
            </a>
          </li>
          <li>
            <a 
              href="#accounts" 
              className={activeSection === 'accounts' ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('accounts')
                document.getElementById('accounts')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="sidebar-icon"><UsersIcon /></span>
              <span>Account Management</span>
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
          <h1 className="page-title">Management <span className="gradient-text">Dashboard</span></h1>
          <p className="dashboard-subtitle">Monitor and manage your café operations</p>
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
                background: 'linear-gradient(135deg, var(--orange-brown), #FF6B35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                boxShadow: '0 5px 20px rgba(216, 67, 21, 0.3)'
              }}>
                <CrownIcon style={{ width: '60px', height: '60px', color: 'white' }} />
              </div>
              <div style={{ flex: 1, minWidth: '250px' }}>
                <h4 style={{ 
                  fontSize: '24px', 
                  margin: '0 0 15px 0',
                  color: 'var(--dark-brown)'
                }}>
                  Admin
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
                    <span style={{ 
                      padding: '4px 12px', 
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      textTransform: 'capitalize',
                      background: 'var(--light-brown)',
                      color: 'var(--dark-brown)'
                    }}>
                      admin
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

        {/* Overview Stats */}
        <div className="dashboard-card modern-dashboard-card" id="overview">
          <div className="card-header">
            <h3>Today's Overview</h3>
            <span className="card-badge">Live Stats</span>
          </div>
          <div className="stats-grid">
            <div className="stat-card modern-stat-card">
              <div className="stat-icon">💰</div>
              <div className="stat-value">${totalSales.toFixed(2)}</div>
              <div className="stat-label">Total Sales</div>
              <div className="stat-change positive">Today's revenue</div>
            </div>
            <div className="stat-card modern-stat-card">
              <div className="stat-icon">📦</div>
              <div className="stat-value">{totalOrders}</div>
              <div className="stat-label">Total Orders</div>
              <div className="stat-change positive">Orders today</div>
            </div>
            <div className="stat-card modern-stat-card">
              <div className="stat-icon">📈</div>
              <div className="stat-value">${avgOrder.toFixed(2)}</div>
              <div className="stat-label">Average Order</div>
              <div className="stat-change positive">Average value</div>
            </div>
            <div className="stat-card modern-stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-value">{orders.length}</div>
              <div className="stat-label">All Orders</div>
              <div className="stat-change positive">Total in system</div>
            </div>
          </div>
          
          <div className="orders-status-grid">
            <div className="status-card">
              <PendingIcon />
              <div className="status-info">
                <div className="status-count">{pendingCount}</div>
                <div className="status-label">Pending Orders</div>
              </div>
            </div>
            <div className="status-card">
              <PreparingIcon />
              <div className="status-info">
                <div className="status-count">{preparingCount}</div>
                <div className="status-label">Preparing</div>
              </div>
            </div>
            <div className="status-card">
              <ReadyIcon />
              <div className="status-info">
                <div className="status-count">{readyCount}</div>
                <div className="status-label">Ready for Pickup</div>
              </div>
            </div>
            <div className="status-card">
              <CompletedIcon />
              <div className="status-info">
                <div className="status-count">{deliveredCount}</div>
                <div className="status-label">Completed Today</div>
              </div>
            </div>
          </div>
        </div>

        {/* Orders Management */}
        <div className="dashboard-card modern-dashboard-card" id="orders">
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
            <h3>Orders Management</h3>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--beige)',
                  background: 'var(--white)',
                  color: 'var(--dark-brown)',
                  fontSize: '14px',
                  fontFamily: "'Poppins', sans-serif",
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Orders</option>
                <option value="pending">Pending</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready</option>
                <option value="on-the-way">On The Way</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <span className="card-badge">{filteredOrders.length} Orders</span>
            </div>
          </div>
          {loadingOrders ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <OrdersIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No orders found</p>
            </div>
          ) : (
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Type</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const getStatusBadgeClass = (status) => {
                      const statusMap = {
                        'pending': 'pending',
                        'preparing': 'preparing',
                        'ready': 'ready',
                        'on-the-way': 'ready',
                        'delivered': 'completed',
                        'cancelled': 'pending'
                      }
                      return statusMap[status] || 'pending'
                    }

                    const getStatusLabel = (status) => {
                      const statusMap = {
                        'pending': 'Pending',
                        'preparing': 'Preparing',
                        'ready': 'Ready',
                        'on-the-way': 'On The Way',
                        'delivered': 'Delivered',
                        'cancelled': 'Cancelled'
                      }
                      return statusMap[status] || status
                    }

                    return (
                      <tr key={order._id}>
                        <td>{formatOrderId(order._id)}</td>
                        <td>
                          {order.customerId?.name || 'Unknown'}
                          {order.customerId?.email && (
                            <div style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '2px' }}>
                              {order.customerId.email}
                            </div>
                          )}
                        </td>
                        <td style={{ maxWidth: '200px', fontSize: '13px' }}>
                          {formatOrderItems(order.items)}
                        </td>
                        <td>
                          <span className={`order-type-badge ${order.orderType}`}>
                            {order.orderType === 'delivery' ? 'Delivery' : 'Restaurant'}
                          </span>
                          {order.orderType === 'delivery' && order.deliveryAddress && (
                            <div style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px' }}>
                              {order.deliveryAddress.substring(0, 30)}...
                            </div>
                          )}
                          {order.orderType === 'restaurant' && order.tableNumber && (
                            <div style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px' }}>
                              Table {order.tableNumber}
                            </div>
                          )}
                        </td>
                        <td>${order.totalPrice.toFixed(2)}</td>
                        <td>
                          <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                        <td style={{ fontSize: '13px' }}>{formatDateTime(order.createdAt)}</td>
                        <td>
                          <span style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                            View only
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Sales by Order Type */}
        <div className="dashboard-card modern-dashboard-card" id="sales">
          <div className="card-header">
            <h3>Sales by Order Type</h3>
            <span className="card-badge">Analytics</span>
          </div>
          <div className="sales-breakdown">
            <div className="breakdown-row">
              <div className="breakdown-item">
                <span className="breakdown-label">Delivery Orders</span>
                <span className="breakdown-value">
                  ${deliverySales.toFixed(2)} ({deliveryPercentage}%)
                  <span style={{ fontSize: '12px', display: 'block', marginTop: '4px', color: 'var(--text-light)' }}>
                    {deliveryOrders.length} orders
                  </span>
                </span>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">Restaurant Orders</span>
                <span className="breakdown-value">
                  ${restaurantSales.toFixed(2)} ({restaurantPercentage}%)
                  <span style={{ fontSize: '12px', display: 'block', marginTop: '4px', color: 'var(--text-light)' }}>
                    {restaurantOrders.length} orders
                  </span>
                </span>
              </div>
            </div>
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--beige)', textAlign: 'center' }}>
              <span style={{ fontSize: '14px', color: 'var(--text-light)', fontWeight: '600' }}>
                Total Sales: ${totalAllSales.toFixed(2)} ({orders.length} total orders)
              </span>
            </div>
          </div>
        </div>

        {/* Products Management */}
        <div className="dashboard-card modern-dashboard-card" id="products">
          <div className="card-header">
            <h3>Products Management</h3>
            {!loadingProducts && (
              <span className="card-badge">{products.length} Products</span>
            )}
          </div>
          {loadingProducts ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              Loading products...
            </div>
          ) : Object.keys(productsByCategory).length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
              <ProductsIcon style={{ width: '48px', height: '48px', margin: '0 auto 16px', opacity: 0.3 }} />
              <p>No products found</p>
            </div>
          ) : (
            <div className="products-grid-admin">
              {Object.entries(productsByCategory).map(([category, categoryProducts]) => (
                <div key={category} className="product-category-section">
                  <h4>{category}</h4>
                  <div className="product-list-admin">
                    {categoryProducts.map((product) => (
                      <div key={product._id} className="product-row" style={{
                        opacity: product.isAvailable ? 1 : 0.6,
                        borderLeft: product.isAvailable ? 'none' : '3px solid #f44336',
                        paddingLeft: product.isAvailable ? '15px' : '15px'
                      }}>
                        <span className="product-name-admin">{product.name}</span>
                        <span className="product-price">${product.price.toFixed(2)}</span>
                        <div className="product-row-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                          <span className={`product-stock ${product.isAvailable ? 'in-stock' : 'out-of-stock'}`}>
                            {product.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                          <button
                            onClick={() => toggleProductAvailability(product._id, product.isAvailable)}
                            disabled={updatingProductAvailability === product._id}
                            style={{
                              padding: '6px 16px',
                              background: product.isAvailable ? 'rgba(244, 67, 54, 0.1)' : 'rgba(76, 175, 80, 0.1)',
                              color: product.isAvailable ? '#f44336' : '#4caf50',
                              border: `1px solid ${product.isAvailable ? 'rgba(244, 67, 54, 0.3)' : 'rgba(76, 175, 80, 0.3)'}`,
                              borderRadius: '8px',
                              fontSize: '12px',
                              fontWeight: '600',
                              cursor: updatingProductAvailability === product._id ? 'not-allowed' : 'pointer',
                              opacity: updatingProductAvailability === product._id ? 0.6 : 1,
                              fontFamily: "'Poppins', sans-serif",
                              transition: 'all 0.2s ease',
                              whiteSpace: 'nowrap',
                              minWidth: 'fit-content'
                            }}
                            onMouseEnter={(e) => {
                              if (updatingProductAvailability !== product._id) {
                                e.target.style.transform = 'translateY(-2px)'
                                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)'
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.transform = 'translateY(0)'
                              e.target.style.boxShadow = 'none'
                            }}
                          >
                            {updatingProductAvailability === product._id 
                              ? 'Updating...' 
                              : product.isAvailable 
                                ? 'Mark Unavailable' 
                                : 'Mark Available'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Product Mix - Products Bought Together */}
          <div className="product-mix-section">
            <div className="card-header">
              <h4>Popular Product Combinations</h4>
              <span className="card-badge">Customer Mix</span>
            </div>
            <p className="section-description">Products frequently bought together by customers</p>
            
            {topCombinationsWithStats.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
                <p>No product combinations found. Need at least 2 products per order.</p>
              </div>
            ) : (
              <div className="product-mix-grid">
                {topCombinationsWithStats.map((combo) => (
                  <div key={`${combo.product1Id}-${combo.product2Id}`} className="mix-card">
                    <div className="mix-header">
                      <span className="mix-rank">#{combo.rank}</span>
                      <span className="mix-frequency">{combo.frequency} {combo.frequency === 1 ? 'time' : 'times'}</span>
                    </div>
                    <div className="mix-products">
                      <div className="mix-product-item">
                        <span className="mix-product-icon">{getProductEmoji(combo.product1Name)}</span>
                        <span className="mix-product-name">{combo.product1Name}</span>
                      </div>
                      <span className="mix-connector">+</span>
                      <div className="mix-product-item">
                        <span className="mix-product-icon">{getProductEmoji(combo.product2Name)}</span>
                        <span className="mix-product-name">{combo.product2Name}</span>
                      </div>
                    </div>
                    <div className="mix-stats">
                      <span className="mix-percentage">{combo.percentage}% of orders</span>
                      <span className="mix-revenue">${combo.revenue.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Customer Insights */}
        <div className="dashboard-card modern-dashboard-card" id="customers">
          <div className="card-header">
            <h3>Customer Insights</h3>
            <span className="card-badge">Analytics</span>
          </div>
          <div className="customer-stats-grid">
            <div className="customer-stat-card">
              <h4>Total Customers</h4>
              <div className="customer-value">{totalCustomers}</div>
              <div className="customer-change positive">+{newCustomersThisMonth} this month</div>
            </div>
            <div className="customer-stat-card">
              <h4>Repeat Customers</h4>
              <div className="customer-value">{repeatCustomers}</div>
              <div className="customer-change">{repeatCustomerPercentage}% retention</div>
            </div>
            <div className="customer-stat-card">
              <h4>New Customers</h4>
              <div className="customer-value">{newCustomersThisWeek}</div>
              <div className="customer-change positive">This week</div>
            </div>
            <div className="customer-stat-card">
              <h4>Avg Orders per Customer</h4>
              <div className="customer-value">{avgOrdersPerCustomer}</div>
              <div className="customer-change">Average across all customers</div>
            </div>
          </div>
          
          <div className="recent-customers" style={{ marginTop: '30px' }}>
            <h4 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600', color: 'var(--dark-brown)' }}>Recent Customers</h4>
            {recentCustomers.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-light)' }}>
                <p>No customers yet</p>
              </div>
            ) : (
              <div className="customer-list">
                {recentCustomers.map((customer) => (
                  <div key={customer.id} className="customer-item">
                    <div className="customer-info">
                      <span className="customer-name">{customer.name}</span>
                      {customer.email && (
                        <span className="customer-email">{customer.email}</span>
                      )}
                    </div>
                    <div className="customer-stats">
                      <span className="customer-orders">{customer.orders.length} {customer.orders.length === 1 ? 'order' : 'orders'}</span>
                      <span className="customer-total">${customer.totalSpent.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Account Management */}
        <div className="dashboard-card modern-dashboard-card" id="accounts">
          <div className="card-header">
            <h3>Account Management</h3>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="card-badge">Staff, Delivery & Admin</span>
              <button 
                className="btn btn-modern btn-white"
                onClick={fetchAccounts}
                disabled={loadingAccounts}
                style={{ 
                  padding: '8px 16px', 
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                title="Refresh accounts from database"
              >
                <span>🔄 Refresh</span>
              </button>
              <button 
                className="btn btn-modern btn-primary"
                onClick={() => setShowCreateForm(!showCreateForm)}
                style={{ 
                  padding: '8px 16px', 
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <PlusIcon />
                <span>Create Account</span>
              </button>
            </div>
          </div>
          
          {createError && createError.includes('Failed to load') && (
            <div style={{
              padding: '12px',
              margin: '20px',
              backgroundColor: '#fee',
              color: '#c33',
              borderRadius: '8px',
              fontSize: '14px',
              textAlign: 'center'
            }}>
              {createError}
            </div>
          )}

          {/* Create Account Form */}
          {showCreateForm && (
            <div style={{ 
              padding: '20px', 
              background: '#f9f9f9', 
              borderRadius: '8px', 
              marginBottom: '20px',
              border: '1px solid #e0e0e0'
            }}>
              <h4 style={{ marginTop: '0', marginBottom: '20px', color: 'var(--dark-brown)' }}>
                Create New Account
              </h4>
              
              {createError && (
                <div style={{
                  padding: '12px',
                  marginBottom: '20px',
                  backgroundColor: '#fee',
                  color: '#c33',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}>
                  {createError}
                </div>
              )}

              <form onSubmit={handleCreateAccount}>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                  gap: '15px',
                  marginBottom: '20px'
                }}>
                  <div className="form-group modern-form-group">
                    <label htmlFor="create-name">
                      <span className="label-icon"><UserIcon /></span>
                      Full Name *
                    </label>
                    <input 
                      type="text" 
                      id="create-name"
                      name="name" 
                      placeholder="Enter full name" 
                      className="modern-input" 
                      value={createFormData.name}
                      onChange={handleCreateInputChange}
                      required 
                    />
                  </div>

                  <div className="form-group modern-form-group">
                    <label htmlFor="create-email">
                      <span className="label-icon"><MailIcon /></span>
                      Email Address *
                    </label>
                    <input 
                      type="email" 
                      id="create-email"
                      name="email" 
                      placeholder="Enter email address" 
                      className="modern-input" 
                      value={createFormData.email}
                      onChange={handleCreateInputChange}
                      required 
                    />
                  </div>

                  <div className="form-group modern-form-group">
                    <label htmlFor="create-phone">
                      <span className="label-icon"><PhoneIcon /></span>
                      Phone Number (Optional)
                    </label>
                    <input 
                      type="tel" 
                      id="create-phone"
                      name="phone" 
                      placeholder="Enter phone number" 
                      className="modern-input" 
                      value={createFormData.phone}
                      onChange={handleCreateInputChange}
                    />
                  </div>

                  <div className="form-group modern-form-group">
                    <label htmlFor="create-role">
                      <span className="label-icon"><CrownIcon /></span>
                      Role *
                    </label>
                    <select 
                      id="create-role"
                      name="role" 
                      className="modern-input" 
                      value={createFormData.role}
                      onChange={handleCreateInputChange}
                      required
                      style={{ 
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #e0e0e0',
                        fontSize: '14px',
                        background: 'white'
                      }}
                    >
                      <option value="admin">Admin</option>
                      <option value="staff">Staff</option>
                      <option value="delivery">Delivery</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button 
                    type="button"
                    className="btn btn-modern btn-white"
                    onClick={() => {
                      setShowCreateForm(false)
                      setCreateFormData({ name: '', email: '', phone: '', role: 'staff' })
                      setCreateError('')
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-modern btn-primary"
                    disabled={createLoading}
                  >
                    {createLoading ? 'Creating...' : 'Create Account'}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          <div className="accounts-table-wrapper">
            <table className="accounts-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map(account => (
                  <tr key={account.id}>
                    <td>{account.name}</td>
                    <td>{account.email}</td>
                    <td>
                      {editingAccount === account.id ? (
                        <select 
                          className="role-select"
                          value={account.role}
                          onChange={(e) => handleModifyRole(account.id, e.target.value)}
                          onBlur={() => setEditingAccount(null)}
                          autoFocus
                        >
                          <option value="admin">Admin</option>
                          <option value="staff">Staff</option>
                          <option value="delivery">Delivery</option>
                        </select>
                      ) : (
                        <span className={getRoleBadgeClass(account.role)}>
                          {account.role.charAt(0).toUpperCase() + account.role.slice(1)}
                        </span>
                      )}
                    </td>
                    <td>{account.createdAt}</td>
                    <td>
                      <div className="account-actions">
                        <button 
                          className="action-btn signin-btn"
                          onClick={() => handleSignInAs(account)}
                          title="Sign in as this user"
                        >
                          <LogInIcon />
                          <span>Sign In</span>
                        </button>
                        <button 
                          className="action-btn edit-btn"
                          onClick={() => setEditingAccount(account.id)}
                          title="Modify role"
                        >
                          <EditIcon />
                          <span>Edit Role</span>
                        </button>
                        <button 
                          className="action-btn delete-btn"
                          onClick={() => setDeleteConfirm(account.id)}
                          title="Delete account"
                        >
                          <TrashIcon />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loadingAccounts && (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-light)' }}>
                Loading accounts from database...
              </div>
            )}
            {!loadingAccounts && accounts.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-light)' }}>
                <p style={{ fontSize: '16px', marginBottom: '10px' }}>No staff, delivery, or admin accounts found</p>
                <p style={{ fontSize: '14px' }}>Create a new account to get started</p>
              </div>
            )}
          </div>

          {/* Delete Confirmation Modal */}
          {deleteConfirm && (
            <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h3>Confirm Deletion</h3>
                <p>Are you sure you want to delete this account? This action cannot be undone.</p>
                <div className="modal-actions">
                  <button 
                    className="btn btn-modern btn-primary"
                    onClick={() => handleDeleteAccount(deleteConfirm)}
                  >
                    Delete
                  </button>
                  <button 
                    className="btn btn-modern btn-white"
                    onClick={() => setDeleteConfirm(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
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

export default AdminDashboard

