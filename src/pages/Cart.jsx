import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { routes } from '../utils/routes'
import { 
  ShoppingCartIcon, 
  CoffeeIcon, 
  XIcon, 
  PlusIcon, 
  MinusIcon, 
  ArrowRightIcon,
  DeliveryIcon,
  StoreIcon,
  MapPinIcon,
  MapIcon,
  CameraIcon,
  TableIcon,
  MailIcon,
  UploadIcon,
  CreditCardIcon,
  LockIcon
} from '../components/Icons'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function Cart() {
  const navigate = useNavigate()
  const [orderType, setOrderType] = useState('delivery')
  const [cartItems, setCartItems] = useState([])
  const [subtotal, setSubtotal] = useState(0)
  const [total, setTotal] = useState(0)
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [doorPhoto, setDoorPhoto] = useState(null)
  const [doorPhotoPreview, setDoorPhotoPreview] = useState(null)

  // Function to load cart from localStorage
  const loadCart = () => {
    try {
      const savedCart = localStorage.getItem('cart')
      console.log('=== CART LOADING DEBUG ===')
      console.log('Raw cart from localStorage:', savedCart)
      
      if (savedCart) {
        try {
          const cart = JSON.parse(savedCart)
          console.log('Parsed cart:', cart)
          console.log('Is array?', Array.isArray(cart))
          console.log('Cart length:', cart?.length)
          
          if (Array.isArray(cart) && cart.length > 0) {
            console.log('Setting cart items:', cart)
            setCartItems(cart)
          } else {
            console.log('Cart is empty or not an array, setting empty array')
            setCartItems([])
          }
        } catch (parseError) {
          console.error('Error parsing cart JSON:', parseError)
          setCartItems([])
        }
      } else {
        console.log('No cart found in localStorage (null or empty)')
        setCartItems([])
      }
      console.log('=== END CART LOADING DEBUG ===')
    } catch (error) {
      console.error('Error in loadCart function:', error)
      setCartItems([])
    }
  }

  // Check if user is logged in and load cart
  useEffect(() => {
    const loadCartFromDatabase = async (userId) => {
      try {
        const response = await axios.get(`${API_BASE_URL.replace('/api', '')}/api/cart/${userId}`)
        if (response.data.success && response.data.cart && response.data.cart.items && response.data.cart.items.length > 0) {
          const dbCartItems = response.data.cart.items.map(item => ({
            id: item.productId?._id || item.productId,
            name: item.name || item.productId?.name,
            price: item.price || item.productId?.price,
            image: item.image || item.productId?.image,
            description: item.description || '',
            category: item.category || item.productId?.category,
            quantity: item.quantity || 1
          }))
          
          console.log('Loaded cart from database:', dbCartItems)
          
          // Only update if database has items and localStorage is empty or different
          const localCart = localStorage.getItem('cart')
          if (!localCart || localCart === '[]' || JSON.parse(localCart).length === 0) {
            setCartItems(dbCartItems)
            localStorage.setItem('cart', JSON.stringify(dbCartItems))
          }
        }
      } catch (error) {
        console.error('Error loading cart from database:', error)
        // Don't override localStorage if database fails
      }
    }

    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        
        // Load from localStorage FIRST (immediate)
        loadCart()
        
        // Then sync with database in background (if user is logged in)
        if (parsedUser._id) {
          loadCartFromDatabase(parsedUser._id)
        }
      } catch (error) {
        console.error('Error parsing user data:', error)
        setUser(null)
        setCartItems([])
      }
    } else {
      // User not logged in - redirect to login
      alert('You need to be logged in to view your cart. Redirecting to login page...')
      navigate(`/${routes.login}`)
    }
    setCheckingAuth(false)
  }, [navigate])

  // Listen for storage changes (when cart is updated from Menu page or other tabs)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'cart') {
        console.log('Cart updated in localStorage (storage event), reloading...')
        loadCart()
      }
    }

    // Listen for storage events (from other tabs/windows)
    window.addEventListener('storage', handleStorageChange)
    
    // Also listen for custom events (from same tab)
    const handleCartUpdated = () => {
      console.log('Cart updated event received, reloading cart...')
      loadCart()
    }
    
    window.addEventListener('cartUpdated', handleCartUpdated)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('cartUpdated', handleCartUpdated)
    }
  }, [])

  // Reload cart when page becomes visible (in case it was updated while tab was inactive)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadCart()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  // Calculate totals when cart changes or order type changes
  useEffect(() => {
    const newSubtotal = cartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity)
    }, 0)
    setSubtotal(newSubtotal)
    
    // Add $10 delivery fee if order type is delivery
    const deliveryFee = orderType === 'delivery' ? 10 : 0
    setTotal(newSubtotal + deliveryFee)
  }, [cartItems, orderType])

  // Save cart to localStorage and database whenever it changes
  useEffect(() => {
    // Don't save if we're still checking auth or if user is not set
    if (checkingAuth || !user || !user._id) {
      return
    }

    // Save to localStorage
    if (cartItems.length > 0) {
      localStorage.setItem('cart', JSON.stringify(cartItems))
      
      // Also save to database
      const saveCartToDatabase = async () => {
        try {
          await axios.post(`${API_BASE_URL.replace('/api', '')}/api/cart/save`, {
            customerId: user._id,
            items: cartItems
          }, {
            headers: {
              'Content-Type': 'application/json'
            }
          })
          console.log('Cart saved to database successfully')
        } catch (error) {
          console.error('Error saving cart to database:', error)
          // Don't show error to user, just log it
        }
      }
      
      // Debounce database saves (only save after 1 second of no changes)
      const timeoutId = setTimeout(saveCartToDatabase, 1000)
      return () => clearTimeout(timeoutId)
    } else {
      localStorage.removeItem('cart')
    }
  }, [cartItems, user, checkingAuth])

  const updateQuantity = (productId, change) => {
    setCartItems(prevItems => {
      return prevItems.map(item => {
        if (item.id === productId) {
          const newQuantity = item.quantity + change
          if (newQuantity <= 0) {
            return null // Mark for removal
          }
          return { ...item, quantity: newQuantity }
        }
        return item
      }).filter(item => item !== null) // Remove items with quantity 0
    })
  }

  const removeItem = (productId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId))
  }

  // Handle location sharing
  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser. Please enter your address manually.')
      return
    }

    setLocationLoading(true)
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          
          // Use reverse geocoding to get address from coordinates
          // Using OpenStreetMap Nominatim API (free, no API key needed)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          )
          
          if (response.ok) {
            const data = await response.json()
            const address = data.display_name || `${latitude}, ${longitude}`
            
            // Fill the address textarea
            const addressInput = document.getElementById('address')
            if (addressInput) {
              addressInput.value = address
              // Trigger input event to update form state
              addressInput.dispatchEvent(new Event('input', { bubbles: true }))
            }
            
            alert(`Location found! Address filled: ${address}`)
          } else {
            // Fallback: use coordinates
            const addressInput = document.getElementById('address')
            if (addressInput) {
              addressInput.value = `${latitude}, ${longitude}`
              addressInput.dispatchEvent(new Event('input', { bubbles: true }))
            }
            alert(`Location found! Coordinates: ${latitude}, ${longitude}`)
          }
        } catch (error) {
          console.error('Error getting address from location:', error)
          alert('Location found but could not get address. Please enter your address manually.')
        } finally {
          setLocationLoading(false)
        }
      },
      (error) => {
        console.error('Geolocation error:', error)
        let errorMessage = 'Unable to get your location. '
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Location access denied by user.'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information unavailable.'
            break
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.'
            break
          default:
            errorMessage += 'An unknown error occurred.'
            break
        }
        alert(errorMessage)
        setLocationLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )
  }

  // Handle door photo upload
  const handleDoorPhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB')
        return
      }

      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setDoorPhotoPreview(reader.result)
      }
      reader.readAsDataURL(file)
      setDoorPhoto(file)
    }
  }

  // Remove door photo
  const handleRemoveDoorPhoto = () => {
    setDoorPhoto(null)
    setDoorPhotoPreview(null)
    const fileInput = document.getElementById('door-photo')
    if (fileInput) {
      fileInput.value = ''
    }
  }

  const handleOrderSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      // Get form data
      const form = e.target
      const email = form.email.value
      const deliveryAddress = orderType === 'delivery' ? form.address.value : null
      const tableNumber = orderType === 'restaurant' ? parseInt(form['table-number'].value) : null

      // Validate required fields
      if (orderType === 'delivery' && !deliveryAddress) {
        alert('Please enter a delivery address')
        setSubmitting(false)
        return
      }

      if (orderType === 'restaurant' && !tableNumber) {
        alert('Please enter a table number')
        setSubmitting(false)
        return
      }

      if (!user || !user._id) {
        alert('User information not found. Please login again.')
        navigate(`/${routes.login}`)
        return
      }

      // Calculate delivery fee (same logic as in useEffect)
      const deliveryFee = orderType === 'delivery' ? 10 : 0
      const finalTotal = subtotal + deliveryFee

      // Convert door photo to base64 if present
      let doorPhotoBase64 = null
      if (doorPhoto && orderType === 'delivery') {
        try {
          doorPhotoBase64 = await new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result)
            reader.onerror = reject
            reader.readAsDataURL(doorPhoto)
          })
        } catch (error) {
          console.error('Error converting door photo to base64:', error)
          // Continue without door photo if conversion fails
        }
      }

      // Prepare order data for database
      const orderData = {
        customerId: user._id,
        items: cartItems.map(item => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        totalPrice: finalTotal, // Include delivery fee in total
        orderType: orderType,
        deliveryAddress: deliveryAddress,
        tableNumber: tableNumber,
        email: email || user.email,
        doorPhoto: doorPhotoBase64
      }

      // Save order to database
      const response = await axios.post(`${API_BASE_URL.replace('/api', '')}/api/orders/create`, orderData, {
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (response.data.success) {
        const orderId = response.data.order._id || response.data.order.id
        
        // Clear cart from localStorage
        localStorage.removeItem('cart')
        
        // Clear cart from database
        try {
          await axios.delete(`${API_BASE_URL.replace('/api', '')}/api/cart/${user._id}`)
          console.log('Cart cleared from database')
        } catch (error) {
          console.error('Error clearing cart from database:', error)
          // Don't block navigation if this fails
        }
        
        // Clear cart state
        setCartItems([])
        
        // Save order data for confirmation page
        const orderForConfirmation = {
          ...response.data.order,
          items: cartItems,
          subtotal,
          total: finalTotal,
          orderType,
          timestamp: new Date().toISOString()
        }
        localStorage.setItem('currentOrder', JSON.stringify(orderForConfirmation))
        
        // Automatically download PDF receipt
        if (orderId) {
          // Small delay to ensure order is saved
          setTimeout(() => {
            window.open(`${API_BASE_URL.replace('/api', '')}/api/receipts/${orderId}`, '_blank')
          }, 500)
        }
        
        // Navigate to confirmation page
        navigate(`/${routes.orderConfirmation}`)
      } else {
        alert('Failed to create order. Please try again.')
      }
    } catch (error) {
      console.error('Error creating order:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create order. Please try again.'
      alert(`Error: ${errorMessage}`)
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    // Format card number (add spaces every 4 digits)
    const cardNumberInput = document.getElementById('card-number')
    if (cardNumberInput) {
      const formatCardNumber = (e) => {
        let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '')
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value
        if (formattedValue.length > 19) formattedValue = formattedValue.substring(0, 19)
        e.target.value = formattedValue
      }
      cardNumberInput.addEventListener('input', formatCardNumber)
      return () => cardNumberInput.removeEventListener('input', formatCardNumber)
    }
  }, [])

  useEffect(() => {
    // Format expiry date (MM/YY)
    const expiryInput = document.getElementById('expiry-date')
    if (expiryInput) {
      const formatExpiry = (e) => {
        let value = e.target.value.replace(/\D/g, '')
        if (value.length >= 2) {
          value = value.substring(0, 2) + '/' + value.substring(2, 4)
        }
        e.target.value = value
      }
      expiryInput.addEventListener('input', formatExpiry)
      return () => expiryInput.removeEventListener('input', formatExpiry)
    }
  }, [])

  useEffect(() => {
    // Format CVV (numbers only)
    const cvvInput = document.getElementById('cvv')
    if (cvvInput) {
      const formatCVV = (e) => {
        e.target.value = e.target.value.replace(/\D/g, '')
      }
      cvvInput.addEventListener('input', formatCVV)
      return () => cvvInput.removeEventListener('input', formatCVV)
    }
  }, [])

  // Show loading state while checking authentication
  if (checkingAuth) {
    return (
      <div className="container modern-cart-container">
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
          <h2 style={{ fontSize: '24px', color: 'var(--dark-brown)', marginBottom: '15px', fontWeight: 700 }}>
            Loading...
          </h2>
        </div>
      </div>
    )
  }

  // Show empty cart state
  if (cartItems.length === 0) {
    return (
      <>
        <section className="cart-hero">
          <div className="cart-hero-background"></div>
          <div className="cart-hero-content">
            <div className="cart-badge">
              <ShoppingCartIcon />
              <span>Your Cart</span>
            </div>
            <h1>Your Cart is <span className="gradient-text">Empty</span></h1>
            <p>Add some delicious items to get started!</p>
          </div>
        </section>

        <div className="container modern-cart-container">
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: '80px', marginBottom: '20px' }}>🛒</div>
            <h2 style={{ fontSize: '28px', color: 'var(--dark-brown)', marginBottom: '15px', fontWeight: 700 }}>
              No items in your cart
            </h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '30px', fontSize: '16px' }}>
              Browse our menu and add items to your cart
            </p>
            <Link to={`/${routes.menu}`} className="btn btn-modern btn-primary" style={{ display: 'inline-block' }}>
              Browse Menu
            </Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      {/* Cart Hero Section */}
      <section className="cart-hero">
        <div className="cart-hero-background"></div>
        <div className="cart-hero-content">
          <div className="cart-badge">
            <ShoppingCartIcon />
            <span>Your Order</span>
          </div>
          <h1>Review Your <span className="gradient-text">Cart</span></h1>
          <p>Almost there! Review your items and complete your order.</p>
        </div>
      </section>

      {/* Cart Section */}
      <div className="container modern-cart-container">
        <div className="cart-wrapper">
          {/* Cart Items */}
          <div className="cart-items-section">
            <div className="section-header">
              <h2 className="section-title">Items in Cart</h2>
              <span className="item-count">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}</span>
            </div>

            <div className="modern-cart-items">
              {cartItems.map(item => (
                <div key={item.id} className="modern-cart-item">
                  <div className="cart-item-image-wrapper">
                    <div className="modern-cart-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '15px' }} />
                      ) : (
                        <CoffeeIcon />
                      )}
                    </div>
                    <button 
                      className="remove-item-btn" 
                      title="Remove item"
                      onClick={() => removeItem(item.id)}
                    >
                      <XIcon />
                    </button>
                  </div>
                  <div className="cart-item-details">
                    <h3 className="cart-item-name">{item.name}</h3>
                    <p className="cart-item-unit-price">${item.price.toFixed(2)} per item</p>
                    <div className="modern-quantity-control">
                      <button 
                        className="qty-btn qty-decrease" 
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        <MinusIcon />
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button 
                        className="qty-btn qty-increase" 
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        <PlusIcon />
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-total">
                    <span className="total-price">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary Card */}
          <div className="order-summary-card">
            <div className="order-type-badge-summary">
              <span className="order-type-icon-summary">
                {orderType === 'delivery' ? <DeliveryIcon /> : <StoreIcon />}
              </span>
              <div className="order-type-info">
                <span className="order-type-label-summary">
                  {orderType === 'delivery' ? 'Delivery Order' : 'Restaurant Order'}
                </span>
                <span className="order-type-desc-summary">
                  {orderType === 'delivery' ? 'Will be delivered to your address' : 'Pick up at restaurant'}
                </span>
              </div>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row">
              <span className="summary-label">Subtotal</span>
              <span className="summary-value">${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span className="summary-label">{orderType === 'delivery' ? 'Delivery Fee' : 'Service Fee'}</span>
              <span className="summary-value">
                {orderType === 'delivery' ? `$${10.00.toFixed(2)}` : 'Free'}
              </span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row summary-total">
              <span className="summary-label">Total</span>
              <span className="summary-value gradient-text">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <div className="checkout-section">
          <div className="checkout-card">
            <div className="checkout-header">
              <h2 className="checkout-title">Order Information</h2>
              <p className="checkout-subtitle">Choose delivery or restaurant pickup and fill in your details</p>
            </div>
            
            <form onSubmit={handleOrderSubmit} className="modern-checkout-form">
              {/* Order Type Selection */}
              <div className="modern-form-group">
                <label>
                  <span className="label-icon"><DeliveryIcon /></span>
                  Order Type <span className="required-asterisk">*</span>
                </label>
                <div className="order-type-selection">
                  <label className="order-type-option">
                    <input 
                      type="radio" 
                      name="order-type" 
                      value="delivery" 
                      id="order-delivery" 
                      checked={orderType === 'delivery'}
                      onChange={(e) => setOrderType(e.target.value)}
                      required
                    />
                    <span className="order-type-card">
                      <span className="order-type-icon"><DeliveryIcon /></span>
                      <span className="order-type-label">Delivery</span>
                      <span className="order-type-desc">Deliver to my location</span>
                    </span>
                  </label>
                  <label className="order-type-option">
                    <input 
                      type="radio" 
                      name="order-type" 
                      value="restaurant" 
                      id="order-restaurant"
                      checked={orderType === 'restaurant'}
                      onChange={(e) => setOrderType(e.target.value)}
                      required
                    />
                    <span className="order-type-card">
                      <span className="order-type-icon"><StoreIcon /></span>
                      <span className="order-type-label">Restaurant</span>
                      <span className="order-type-desc">Pick up at restaurant</span>
                    </span>
                  </label>
                </div>
                <p className="form-hint">Please select your preferred order type. This is required to complete your order.</p>
              </div>

              {/* Form Sections Wrapper */}
              <div className="form-sections-wrapper">
                {/* Delivery Section */}
                <div className="delivery-section" id="delivery-section">
                  <div className="modern-form-group">
                    <label htmlFor="address">
                      <span className="label-icon"><MapPinIcon /></span>
                      Delivery Address <span className="required-asterisk">*</span>
                    </label>
                    <textarea 
                      id="address" 
                      name="address" 
                      rows="3" 
                      placeholder="Enter your full delivery address" 
                      className="modern-input modern-textarea" 
                      required={orderType === 'delivery'}
                    ></textarea>
                  </div>

                  <div className="modern-form-group">
                    <label>
                      <span className="label-icon"><MapIcon /></span>
                      Share Live Location
                    </label>
                    <button 
                      type="button" 
                      className="btn btn-modern btn-white location-btn"
                      onClick={handleShareLocation}
                      disabled={locationLoading}
                    >
                      <span className="location-icon"><MapPinIcon /></span>
                      <span>{locationLoading ? 'Getting Location...' : 'Share My Location'}</span>
                    </button>
                    <p className="form-hint">
                      {locationLoading 
                        ? 'Please allow location access in your browser...' 
                        : 'Click to automatically fill your address using your current location'}
                    </p>
                  </div>

                  <div className="modern-form-group">
                    <label htmlFor="door-photo">
                      <span className="label-icon"><CameraIcon /></span>
                      Upload Door Photo <span className="optional-badge">Optional</span>
                    </label>
                    <div className="file-upload-wrapper">
                      <input 
                        type="file" 
                        id="door-photo" 
                        name="door-photo" 
                        accept="image/*" 
                        className="file-input" 
                        onChange={handleDoorPhotoChange}
                      />
                      <label htmlFor="door-photo" className="file-upload-label">
                        <span className="upload-icon"><UploadIcon /></span>
                        <span className="upload-text">
                          {doorPhoto ? doorPhoto.name : 'Choose Photo'}
                        </span>
                      </label>
                    </div>
                    {doorPhotoPreview && (
                      <div style={{ marginTop: '15px', position: 'relative' }}>
                        <img 
                          src={doorPhotoPreview} 
                          alt="Door photo preview" 
                          style={{
                            width: '100%',
                            maxWidth: '300px',
                            height: 'auto',
                            borderRadius: '10px',
                            border: '2px solid var(--beige)',
                            display: 'block'
                          }}
                        />
                        <button
                          type="button"
                          onClick={handleRemoveDoorPhoto}
                          style={{
                            marginTop: '10px',
                            padding: '8px 16px',
                            background: 'rgba(244, 67, 54, 0.1)',
                            color: '#f44336',
                            border: '1px solid rgba(244, 67, 54, 0.3)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            fontFamily: "'Poppins', sans-serif"
                          }}
                        >
                          Remove Photo
                        </button>
                      </div>
                    )}
                    <p className="form-hint">Help our delivery person find your door easily (Max 5MB)</p>
                  </div>
                </div>

                {/* Restaurant Section */}
                <div className="restaurant-section" id="restaurant-section">
                  <div className="modern-form-group">
                    <label htmlFor="table-number">
                      <span className="label-icon"><TableIcon /></span>
                      Table Number <span className="required-asterisk">*</span>
                    </label>
                    <input 
                      type="number" 
                      id="table-number" 
                      name="table-number" 
                      placeholder="Enter your table number (e.g., 5, 12, 23)" 
                      className="modern-input" 
                      min="1" 
                      required={orderType === 'restaurant'}
                    />
                    <p className="form-hint">Please provide your table number so we can bring your order to you</p>
                  </div>
                </div>
              </div>

              <div className="modern-form-group">
                <label htmlFor="email">
                  <span className="label-icon"><MailIcon /></span>
                  Email Address
                </label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  defaultValue={user?.email || ''} 
                  placeholder={user?.email || "Enter your email address"} 
                  className="modern-input" 
                  required 
                />
                {user?.email && (
                  <p className="form-hint" style={{ marginTop: '5px', fontSize: '13px', color: 'var(--text-light)' }}>
                    Using your account email: {user.email}
                  </p>
                )}
              </div>

              {/* Payment Section */}
              <div className="payment-section">
                <div className="payment-header">
                  <h3 className="payment-title">
                    <span className="label-icon"><CreditCardIcon /></span>
                    Payment Information
                  </h3>
                  <div className="payment-security">
                    <LockIcon />
                    <span>Secure Payment</span>
                  </div>
                </div>

                <div className="modern-form-group">
                  <label htmlFor="card-number">
                    Card Number <span className="required-asterisk">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="card-number" 
                    name="card-number" 
                    placeholder="1234 5678 9012 3456" 
                    className="modern-input" 
                    maxLength="19"
                    required 
                  />
                </div>

                <div className="payment-row">
                  <div className="modern-form-group">
                    <label htmlFor="expiry-date">
                      Expiry Date <span className="required-asterisk">*</span>
                    </label>
                    <input 
                      type="text" 
                      id="expiry-date" 
                      name="expiry-date" 
                      placeholder="MM/YY" 
                      className="modern-input" 
                      maxLength="5"
                      required 
                    />
                  </div>

                  <div className="modern-form-group">
                    <label htmlFor="cvv">
                      CVV <span className="required-asterisk">*</span>
                    </label>
                    <input 
                      type="text" 
                      id="cvv" 
                      name="cvv" 
                      placeholder="123" 
                      className="modern-input" 
                      maxLength="4"
                      required 
                    />
                  </div>
                </div>

                <div className="modern-form-group">
                  <label htmlFor="card-name">
                    Cardholder Name <span className="required-asterisk">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="card-name" 
                    name="card-name" 
                    placeholder="John Doe" 
                    className="modern-input" 
                    required 
                  />
                </div>

                <div className="payment-methods">
                  <span className="payment-methods-label">Accepted Payment Methods:</span>
                  <div className="payment-icons">
                    <div className="payment-icon">Visa</div>
                    <div className="payment-icon">Mastercard</div>
                    <div className="payment-icon">Amex</div>
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn-modern btn-primary submit-order-btn"
                  disabled={submitting}
                >
                  <span>{submitting ? 'Processing...' : 'Complete Order'}</span>
                  {!submitting && <span className="btn-arrow"><ArrowRightIcon /></span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default Cart
