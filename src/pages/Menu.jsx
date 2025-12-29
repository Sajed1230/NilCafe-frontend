import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { routes } from '../utils/routes'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function Menu() {
  const navigate = useNavigate()
  const [products, setProducts] = useState({
    Coffee: [],
    Tea: [],
    Juices: [],
    Snacks: [],
    Desserts: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [user, setUser] = useState(null)

  // Check if user is logged in
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        setUser(JSON.parse(userData))
      } catch (error) {
        console.error('Error parsing user data:', error)
        setUser(null)
      }
    }
  }, [])

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError(null)
        // Add a small delay for smoother UX (optional)
        await new Promise(resolve => setTimeout(resolve, 300))
        
        const response = await axios.get(`${API_BASE_URL.replace('/api', '')}/products/api`)
        
        if (response.data.success && response.data.products) {
          // Group products by category
          const groupedProducts = {
            Coffee: [],
            Tea: [],
            Juices: [],
            Snacks: [],
            Desserts: []
          }
          
          response.data.products.forEach(product => {
            if (product.category && groupedProducts[product.category]) {
              groupedProducts[product.category].push({
                id: product._id,
                name: product.name,
                description: product.description || '',
                price: product.price,
                image: product.image || 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=300&fit=crop',
                category: product.category,
                isAvailable: product.isAvailable
              })
            }
          })
          
          setProducts(groupedProducts)
        }
      } catch (error) {
        console.error('Error fetching products:', error)
        setError('Failed to load products. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  useEffect(() => {
    // Set category nav position based on actual header height
    const updateCategoryNavPosition = () => {
      const header = document.querySelector('.stylish-header')
      const categoryNav = document.querySelector('.category-nav-container')
      if (header && categoryNav) {
        const headerHeight = header.offsetHeight
        categoryNav.style.top = `${headerHeight}px`
      }
    }

    // Update active category link based on scroll position
    const updateActiveCategory = () => {
      const sections = ['coffee', 'tea', 'juices', 'snacks', 'desserts']
      const categoryLinks = document.querySelectorAll('.category-link')
      const scrollPosition = window.scrollY + 200 // Account for header offset
      
      sections.forEach((sectionId) => {
        const section = document.getElementById(sectionId)
        if (section) {
          const sectionTop = section.offsetTop
          const sectionBottom = sectionTop + section.offsetHeight
          
          if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
            categoryLinks.forEach(link => link.classList.remove('active'))
            const activeLink = document.querySelector(`.category-link[href="#${sectionId}"]`)
            if (activeLink) {
              activeLink.classList.add('active')
            }
          }
        }
      })
    }

    // Update on load and resize
    const updatePosition = () => {
      requestAnimationFrame(() => {
        updateCategoryNavPosition()
        updateActiveCategory()
      })
    }

    const timer = setTimeout(updatePosition, 0)
    const delayedUpdate = setTimeout(updatePosition, 100)
    const finalUpdate = setTimeout(updatePosition, 300)
    
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updateActiveCategory)
    
    // Handle smooth scroll with offset for sticky header
    const handleAnchorClick = (e) => {
      const href = e.target.getAttribute('href')
      if (href && href.startsWith('#')) {
        e.preventDefault()
        const targetId = href.substring(1)
        const targetElement = document.getElementById(targetId)
        if (targetElement) {
          // Update active state
          document.querySelectorAll('.category-link').forEach(link => {
            link.classList.remove('active')
          })
          e.target.classList.add('active')
          
          const header = document.querySelector('.stylish-header')
          const categoryNav = document.querySelector('.category-nav-container')
          const headerHeight = header ? header.offsetHeight : 0
          const navHeight = categoryNav ? categoryNav.offsetHeight : 0
          const offset = headerHeight + navHeight + 20
          
          const targetPosition = targetElement.offsetTop - offset
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          })
        }
      }
    }

    // Add click listeners to all category links
    const categoryLinks = document.querySelectorAll('.category-link')
    categoryLinks.forEach(link => {
      link.addEventListener('click', handleAnchorClick)
    })

    // Handle hash changes on page load
    if (window.location.hash) {
      setTimeout(() => {
        const targetId = window.location.hash.substring(1)
        const targetElement = document.getElementById(targetId)
        if (targetElement) {
          const header = document.querySelector('.stylish-header')
          const categoryNav = document.querySelector('.category-nav-container')
          const headerHeight = header ? header.offsetHeight : 0
          const navHeight = categoryNav ? categoryNav.offsetHeight : 0
          const offset = headerHeight + navHeight + 20
          
          const targetPosition = targetElement.offsetTop - offset
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          })
        }
      }, 100)
    }

    return () => {
      categoryLinks.forEach(link => {
        link.removeEventListener('click', handleAnchorClick)
      })
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updateActiveCategory)
      clearTimeout(timer)
      clearTimeout(delayedUpdate)
      clearTimeout(finalUpdate)
    }
  }, [products])

  // Skeleton loader component
  const ProductSkeleton = () => (
    <div className="product-card modern-product-card product-skeleton">
      <div className="product-image modern-product-image skeleton-image"></div>
      <div className="product-info">
        <div className="skeleton-text skeleton-title"></div>
        <div className="skeleton-text skeleton-description"></div>
        <div className="skeleton-text skeleton-description short"></div>
        <div className="product-footer">
          <div className="skeleton-text skeleton-price"></div>
          <div className="skeleton-button"></div>
        </div>
      </div>
    </div>
  )

  const renderProductSection = (categoryKey, sectionId, title, subtitle, badge) => {
    const categoryProducts = products[categoryKey] || []
    
    if (categoryProducts.length === 0 && !loading && !error) {
      return null // Don't render empty sections
    }

    return (
      <div className="menu-section" id={sectionId}>
        <div className="section-header">
          <span className="section-badge">{badge}</span>
          <h2 className="section-title modern-title">{title} <span className="gradient-text">{subtitle}</span></h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>
        {loading ? (
          <div className="products-grid modern-products-grid">
            {[...Array(3)].map((_, index) => (
              <ProductSkeleton key={`skeleton-${sectionId}-${index}`} />
            ))}
          </div>
        ) : error ? (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn btn-modern btn-primary"
              style={{ marginTop: '20px' }}
            >
              Retry
            </button>
          </div>
        ) : categoryProducts.length > 0 ? (
          <div className="products-grid modern-products-grid">
            {categoryProducts.map((product, index) => {
              const isAvailable = product.isAvailable !== false // Default to true if not set
              return (
              <div 
                key={product.id} 
                className="product-card modern-product-card product-fade-in"
                style={{ 
                  animationDelay: `${index * 0.1}s`,
                  opacity: isAvailable ? 1 : 0.7,
                  position: 'relative'
                }}
              >
                {!isAvailable && (
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: 'rgba(244, 67, 54, 0.95)',
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '700',
                    zIndex: 10,
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                    fontFamily: "'Poppins', sans-serif"
                  }}>
                    UNAVAILABLE
                  </div>
                )}
                <div 
                  className={`product-image modern-product-image ${!isAvailable ? 'unavailable' : ''}`}
                >
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    loading="lazy"
                    onLoad={(e) => {
                      e.target.classList.add('loaded')
                    }}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=300&fit=crop'
                      e.target.classList.add('loaded')
                    }}
                  />
                  {!isAvailable && (
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0, 0, 0, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '12px 12px 0 0',
                      pointerEvents: 'none',
                      zIndex: 2
                    }}>
                      <div style={{
                        background: 'rgba(244, 67, 54, 0.9)',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '700',
                        fontFamily: "'Poppins', sans-serif",
                        pointerEvents: 'none'
                      }}>
                        Currently Unavailable
                      </div>
                    </div>
                  )}
                </div>
                <div className="product-info">
                  <h3 style={{ 
                    color: isAvailable ? 'var(--dark-brown)' : 'var(--text-light)',
                    textDecoration: isAvailable ? 'none' : 'line-through'
                  }}>
                    {product.name}
                  </h3>
                  <p className="description" style={{ 
                    color: isAvailable ? 'var(--text-color)' : 'var(--text-light)'
                  }}>
                    {product.description}
                  </p>
                  <div className="product-footer">
                    <div className="price" style={{ 
                      color: isAvailable ? 'var(--orange-brown)' : 'var(--text-light)'
                    }}>
                      ${product.price.toFixed(2)}
                    </div>
                    <button 
                      onClick={() => {
                        // Prevent adding unavailable products
                        if (!isAvailable) {
                          // Show notification
                          const notification = document.createElement('div')
                          notification.style.cssText = `
                            position: fixed;
                            top: 100px;
                            right: 20px;
                            background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
                            color: white;
                            padding: 16px 24px;
                            border-radius: 12px;
                            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
                            z-index: 10000;
                            font-family: 'Poppins', sans-serif;
                            font-weight: 600;
                            font-size: 16px;
                            display: flex;
                            align-items: center;
                            gap: 10px;
                            animation: slideIn 0.3s ease-out;
                          `
                          notification.innerHTML = `
                            <span style="font-size: 24px;">⚠️</span>
                            <span>${product.name} is currently unavailable</span>
                          `
                          document.body.appendChild(notification)
                          
                          setTimeout(() => {
                            notification.style.animation = 'slideOut 0.3s ease-out'
                            setTimeout(() => {
                              if (document.body.contains(notification)) {
                                document.body.removeChild(notification)
                              }
                            }, 300)
                          }, 3000)
                          return
                        }

                        // Check if user is logged in
                        const userData = localStorage.getItem('user')
                        if (!userData) {
                          // User not logged in - redirect to login
                          navigate(`/${routes.login}`)
                          return
                        }

                        try {
                          // Get current cart from localStorage
                          const cartString = localStorage.getItem('cart')
                          console.log('Current cart from localStorage:', cartString)
                          const currentCart = cartString ? JSON.parse(cartString) : []
                          console.log('Parsed cart:', currentCart)
                          
                          // Check if product already in cart
                          const existingItem = currentCart.find(item => item.id === product.id)
                          console.log('Existing item:', existingItem)
                          console.log('Product being added:', product)
                          
                          let updatedCart
                          if (existingItem) {
                            // Increase quantity
                            updatedCart = currentCart.map(item =>
                              item.id === product.id
                                ? { ...item, quantity: (item.quantity || 1) + 1 }
                                : item
                            )
                          } else {
                            // Add new item
                            const newItem = {
                              id: product.id,
                              name: product.name,
                              price: product.price,
                              image: product.image,
                              description: product.description || '',
                              category: product.category || '',
                              quantity: 1
                            }
                            console.log('Adding new item to cart:', newItem)
                            updatedCart = [...currentCart, newItem]
                          }
                          
                          console.log('Updated cart before saving:', updatedCart)
                          
                        // Save to localStorage
                        localStorage.setItem('cart', JSON.stringify(updatedCart))
                        console.log('Cart saved to localStorage')
                        
                        // Verify it was saved
                        const verifyCart = localStorage.getItem('cart')
                        console.log('Verification - cart in localStorage:', verifyCart)
                        
                        // Save to database
                        const userData = JSON.parse(localStorage.getItem('user'))
                        if (userData && userData._id) {
                          axios.post(`${API_BASE_URL.replace('/api', '')}/api/cart/save`, {
                            customerId: userData._id,
                            items: updatedCart
                          }, {
                            headers: {
                              'Content-Type': 'application/json'
                            }
                          }).then(() => {
                            console.log('Cart saved to database')
                          }).catch(error => {
                            console.error('Error saving cart to database:', error)
                            // Don't show error to user, cart is still in localStorage
                          })
                        }
                        
                        // Dispatch custom event to notify Cart page and Header
                        window.dispatchEvent(new Event('cartUpdated'))
                        
                        // Show success message with better UX
                        // Create a temporary notification element
                        const notification = document.createElement('div')
                        notification.style.cssText = `
                          position: fixed;
                          top: 100px;
                          right: 20px;
                          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
                          color: white;
                          padding: 16px 24px;
                          border-radius: 12px;
                          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
                          z-index: 10000;
                          font-family: 'Poppins', sans-serif;
                          font-weight: 600;
                          font-size: 16px;
                          display: flex;
                          align-items: center;
                          gap: 10px;
                          animation: slideIn 0.3s ease-out;
                        `
                        notification.innerHTML = `
                          <span style="font-size: 24px;">✅</span>
                          <span>${product.name} added to cart!</span>
                        `
                        document.body.appendChild(notification)
                        
                        // Remove notification after 3 seconds
                        setTimeout(() => {
                          notification.style.animation = 'slideOut 0.3s ease-out'
                          setTimeout(() => {
                            document.body.removeChild(notification)
                          }, 300)
                        }, 3000)
                        } catch (error) {
                          console.error('Error adding to cart:', error)
                          alert(`Error adding ${product.name} to cart. Please try again.`)
                        }
                      }}
                      className="btn btn-modern btn-primary btn-cart"
                      disabled={!isAvailable}
                      style={{
                        opacity: isAvailable ? 1 : 0.5,
                        cursor: isAvailable ? 'pointer' : 'not-allowed',
                        background: isAvailable ? undefined : 'var(--light-brown)'
                      }}
                    >
                      {isAvailable ? 'Add to Cart' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </div>
            )
            })}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <>
      {/* Menu Hero Section */}
      <section className="menu-hero">
        <div className="menu-hero-background"></div>
        <div className="menu-hero-content">
          <span className="menu-badge">Our Selection</span>
          <h1 className="menu-hero-title">Discover Our <span className="gradient-text">Menu</span></h1>
          <p className="menu-hero-description">From rich espresso to delightful desserts, explore our carefully crafted selection of premium beverages and treats.</p>
        </div>
      </section>

      {/* Category Navigation */}
      <div className="category-nav-container">
        <div className="category-nav">
          <a href="#coffee" className="category-link active">Coffee</a>
          <a href="#tea" className="category-link">Tea</a>
          <a href="#juices" className="category-link">Juices</a>
          <a href="#snacks" className="category-link">Snacks</a>
          <a href="#desserts" className="category-link">Desserts</a>
        </div>
      </div>

      {/* Menu Section */}
      <div className="menu-container">
        {renderProductSection('Coffee', 'coffee', 'Coffee', 'Collection', 'Hot Beverages')}
        {renderProductSection('Tea', 'tea', 'Tea', 'Selection', 'Hot Beverages')}
        {renderProductSection('Juices', 'juices', 'Fresh', 'Juices', 'Cold Beverages')}
        {renderProductSection('Snacks', 'snacks', 'Snacks &', 'Pastries', 'Light Bites')}
        {renderProductSection('Desserts', 'desserts', 'Desserts', 'Collection', 'Sweet Treats')}
        
        {!loading && !error && Object.values(products).every(cat => cat.length === 0) && (
          <div className="empty-state-menu">
            <div className="empty-icon">🍽️</div>
            <h2>No Products Available</h2>
            <p>Products will appear here once they are added to the menu.</p>
          </div>
        )}
      </div>
    </>
  )
}

export default Menu
