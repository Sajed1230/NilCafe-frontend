import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { routes } from '../utils/routes'
import { UserIcon, XIcon } from './Icons'

function LoginModal({ isOpen, onClose }) {
  const navigate = useNavigate()

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleLogin = () => {
    onClose()
    navigate(`/${routes.login}`)
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <>
      <div 
        className="modal-overlay" 
        onClick={handleBackdropClick}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          animation: 'fadeIn 0.2s ease',
          backdropFilter: 'blur(4px)'
        }}
      >
        <div 
          className="login-modal" 
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'var(--white)',
            padding: '40px',
            borderRadius: '24px',
            maxWidth: '480px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            animation: 'slideInUp 0.3s ease',
            position: 'relative',
            textAlign: 'center'
          }}
        >
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              color: 'var(--text-light)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'var(--beige)'
              e.target.style.color = 'var(--dark-brown)'
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent'
              e.target.style.color = 'var(--text-light)'
            }}
            aria-label="Close"
          >
            <XIcon />
          </button>

          <div 
            className="login-modal-icon"
            style={{
              width: '80px',
              height: '80px',
              margin: '0 auto 24px',
              marginTop: '0',
              background: 'linear-gradient(135deg, var(--orange-brown), #FF6B35)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '40px',
              flexShrink: 0
            }}
          >
            <UserIcon />
          </div>

          <h2 
            className="login-modal-title"
            style={{
              fontSize: '28px',
              fontWeight: '700',
              color: 'var(--dark-brown)',
              marginBottom: '16px',
              marginTop: '0',
              paddingTop: '0',
              fontFamily: "'Poppins', sans-serif",
              textAlign: 'center',
              display: 'block',
              width: '100%',
              lineHeight: '1.2',
              flexShrink: 0
            }}
          >
            Login Required
          </h2>

          <p 
            className="login-modal-message"
            style={{
              fontSize: '16px',
              color: 'var(--text-light)',
              lineHeight: '1.6',
              marginBottom: '32px',
              marginTop: '0',
              fontFamily: "'Poppins', sans-serif",
              textAlign: 'center',
              width: '100%'
            }}
          >
            You need to be logged in to add items to your cart. Would you like to login now?
          </p>

          <div 
            className="login-modal-actions"
            style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}
          >
            <button 
              className="btn btn-modern btn-secondary" 
              onClick={onClose}
              style={{
                padding: '14px 32px',
                background: 'var(--beige)',
                color: 'var(--dark-brown)',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
                transition: 'all 0.2s ease',
                minWidth: '120px'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'var(--light-brown)'
                e.target.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'var(--beige)'
                e.target.style.transform = 'translateY(0)'
              }}
            >
              Cancel
            </button>
            <button 
              className="btn btn-modern btn-primary" 
              onClick={handleLogin}
              style={{
                padding: '14px 32px',
                background: 'linear-gradient(135deg, var(--orange-brown), #FF6B35)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                fontFamily: "'Poppins', sans-serif",
                transition: 'all 0.2s ease',
                minWidth: '120px',
                boxShadow: '0 4px 15px rgba(216, 67, 21, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)'
                e.target.style.boxShadow = '0 6px 20px rgba(216, 67, 21, 0.4)'
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = '0 4px 15px rgba(216, 67, 21, 0.3)'
              }}
            >
              Login
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  )
}

export default LoginModal
