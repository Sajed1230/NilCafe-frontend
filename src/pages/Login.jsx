import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'
import { UserIcon, MailIcon, UploadIcon, ArrowRightIcon } from '../components/Icons'
import { routes } from '../utils/routes'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function Login() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [profileImage, setProfileImage] = useState(null)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError('') // Clear error on input change
  }

  const compressImage = (file, maxWidth = 400, maxHeight = 400, quality = 0.8) => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = (event) => {
        const img = new Image()
        img.src = event.target.result
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height

          // Calculate new dimensions
          if (width > height) {
            if (width > maxWidth) {
              height = (height * maxWidth) / width
              width = maxWidth
            }
          } else {
            if (height > maxHeight) {
              width = (width * maxHeight) / height
              height = maxHeight
            }
          }

          canvas.width = width
          canvas.height = height

          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)

          // Convert to base64 with compression
          const compressedBase64 = canvas.toDataURL('image/jpeg', quality)
          resolve(compressedBase64)
        }
      }
    })
  }

  const handleImageChange = async (e) => {
    const file = e.target.files[0]
    if (file) {
      setProfileImage(file)
      
      // Check file size (warn if too large, but still compress it)
      if (file.size > 5 * 1024 * 1024) { // 5MB
        setError('Image is large, compressing...')
      }

      // Compress image before converting to base64
      try {
        const compressedAvatar = await compressImage(file)
        setFormData(prev => ({
          ...prev,
          avatar: compressedAvatar
        }))
        setError('') // Clear any previous errors
      } catch (err) {
        console.error('Image compression error:', err)
        // Fallback to original if compression fails
        const reader = new FileReader()
        reader.onloadend = () => {
          setFormData(prev => ({
            ...prev,
            avatar: reader.result
          }))
        }
        reader.readAsDataURL(file)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup'
      const payload = isLogin 
        ? { email: formData.email, name: formData.name }
        : { 
            name: formData.name, 
            email: formData.email, 
            phone: formData.phone || '',
            avatar: formData.avatar || ''
          }

      const response = await axios.post(`${API_BASE_URL}${endpoint}`, payload, {
        headers: {
          'Content-Type': 'application/json',
        }
      })

      const data = response.data

      if (data.success && data.user) {
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(data.user))
        
        // Redirect based on role
        const role = data.user.role
        if (role === 'admin') {
          navigate(`/${routes.adminDashboard}`)
        } else if (role === 'staff') {
          navigate(`/${routes.staffDashboard}`)
        } else if (role === 'delivery') {
          navigate(`/${routes.deliveryDashboard}`)
        } else {
          navigate(`/${routes.customerDashboard}`)
        }
      }
    } catch (err) {
      // Axios error handling
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred. Please try again.'
      setError(errorMessage)
      console.error('Authentication error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Login Hero Section */}
      <section className="login-hero">
        <div className="login-hero-background"></div>
        <div className="login-hero-content">
          <div className="login-badge">{isLogin ? 'Welcome Back' : 'Join Us'}</div>
          <h1>{isLogin ? 'Welcome to' : 'Join'} <span className="gradient-text">NileCafe</span></h1>
          <p>{isLogin ? 'Sign in to your account and continue your coffee journey.' : 'Experience premium coffee delivered to your door. Fast, easy, and password-free access.'}</p>
        </div>
      </section>

      {/* Login Form */}
      <div className="login-container modern-login-container">
        <div className="login-card">
          <div className="login-header">
            <h2>{isLogin ? 'Sign In' : 'Create Account'}</h2>
            <p className="login-subtitle">
              {isLogin 
                ? 'Enter your name and email to sign in' 
                : 'No password required! Just enter your details and get started.'}
            </p>
          </div>

          {/* Login/Signup Toggle */}
          <div className="login-toggle-container">
            <div className="toggle-slider" style={{ transform: `translateX(${isLogin ? '0%' : '100%'})` }}></div>
            <button 
              type="button"
              className={`login-toggle-btn ${isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(true)
                setError('')
                // Clear phone and avatar when switching to login
                setFormData(prev => ({
                  ...prev,
                  phone: '',
                  avatar: ''
                }))
              }}
            >
              <span>Login</span>
            </button>
            <button 
              type="button"
              className={`login-toggle-btn ${!isLogin ? 'active' : ''}`}
              onClick={() => {
                setIsLogin(false)
                setError('')
              }}
            >
              <span>Sign Up</span>
            </button>
          </div>
          
          <div className={`form-content-wrapper ${isLogin ? 'login-mode' : 'signup-mode'}`}>
            <div className={`profile-upload modern-profile-upload ${isLogin ? 'hidden' : 'visible'}`}>
              <div className="profile-image-wrapper">
                <div className="profile-image modern-profile-image">
                  {formData.avatar ? (
                    <img 
                      src={formData.avatar} 
                      alt="Profile preview" 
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
                <div className="profile-upload-overlay">
                  <UploadIcon />
                </div>
              </div>
              <input 
                type="file" 
                id="profile-image" 
                name="profile-image" 
                accept="image/*" 
                style={{display: 'none'}} 
                onChange={handleImageChange}
              />
              <label htmlFor="profile-image" className="btn btn-modern btn-white profile-upload-btn">
                <span>{formData.avatar ? 'Change Photo' : 'Upload Photo'}</span>
              </label>
              <p className="profile-hint">Optional: Add your profile picture</p>
            </div>

            <form onSubmit={handleSubmit} className="modern-login-form">
              {error && (
                <div className="error-message" style={{
                  padding: '12px',
                  marginBottom: '20px',
                  backgroundColor: '#fee',
                  color: '#c33',
                  borderRadius: '8px',
                  fontSize: '14px',
                  textAlign: 'center'
                }}>
                  {error}
                </div>
              )}

              <div className="form-group modern-form-group">
                <label htmlFor="name">
                  <span className="label-icon"><UserIcon /></span>
                  Full Name
                </label>
                <input 
                  type="text" 
                  id="name" 
                  name="name" 
                  placeholder="Enter your full name" 
                  className="modern-input" 
                  value={formData.name}
                  onChange={handleInputChange}
                  required 
                />
              </div>

              <div className="form-group modern-form-group">
                <label htmlFor="email">
                  <span className="label-icon"><MailIcon /></span>
                  Email Address
                </label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  placeholder="Enter your email address" 
                  className="modern-input" 
                  value={formData.email}
                  onChange={handleInputChange}
                  required 
                />
              </div>

              {!isLogin && (
                <div className="form-group modern-form-group">
                  <label htmlFor="phone">
                    <span className="label-icon"><UserIcon /></span>
                    Phone Number (Optional)
                  </label>
                  <input 
                    type="tel" 
                    id="phone" 
                    name="phone" 
                    placeholder="Enter your phone number" 
                    className="modern-input" 
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              )}

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn-modern btn-primary login-submit-btn"
                  disabled={loading}
                >
                  <span>{loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}</span>
                  {!loading && <span className="btn-arrow"><ArrowRightIcon /></span>}
                </button>
              </div>

              <div className="login-note">
                <span className="note-icon">✨</span>
                <p>No password required! {isLogin ? 'Sign in with your email and name.' : 'New accounts are automatically created with customer role.'}</p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default Login






