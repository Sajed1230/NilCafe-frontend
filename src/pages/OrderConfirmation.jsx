import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { CheckIcon, CreditCardIcon, LockIcon, SparkleIcon, DownloadIcon } from '../components/Icons'
import { routes } from '../utils/routes'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nilcafe-backend.onrender.com/api'

function OrderConfirmation() {
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get order from localStorage or fetch from API
    const savedOrder = localStorage.getItem('currentOrder')
    if (savedOrder) {
      try {
        const orderData = JSON.parse(savedOrder)
        setOrder(orderData)
      } catch (error) {
        console.error('Error parsing order data:', error)
      }
    } else {
      // If no order in localStorage, redirect to home
      navigate(`/${routes.home}`)
    }
    setLoading(false)
  }, [navigate])

  const handleDownloadReceipt = () => {
    if (order && order._id) {
      // Open PDF download in new tab
      window.open(`${API_BASE_URL.replace('/api', '')}/api/receipts/${order._id}`, '_blank')
    } else {
      alert('Order information not available. Please try again.')
    }
  }

  const handleSendEmailReceipt = async () => {
    if (order && order._id) {
      try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/receipts/${order._id}/send-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        })
        const data = await response.json()
        if (data.success) {
          alert(`Receipt will be sent to ${data.email}`)
        } else {
          alert('Failed to send receipt email. Please download the PDF instead.')
        }
      } catch (error) {
        console.error('Error sending email:', error)
        alert('Failed to send receipt email. Please download the PDF instead.')
      }
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '100px 20px' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
          <h2>Loading order details...</h2>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '100px 20px' }}>
          <h2>No order found</h2>
          <Link to={`/${routes.home}`} className="btn btn-modern btn-primary" style={{ marginTop: '20px', display: 'inline-block' }}>
            Go to Home
          </Link>
        </div>
      </div>
    )
  }

  const orderNumber = order._id || order.orderNumber || 'N/A'
  const orderDate = order.createdAt 
    ? new Date(order.createdAt).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : new Date().toLocaleDateString()
  const totalAmount = order.totalPrice || order.total || 0
  const cardLast4 = order.paymentInfo?.cardNumber 
    ? order.paymentInfo.cardNumber.slice(-4)
    : '3456'

  return (
    <div className="container">
      <div className="order-confirmation-wrapper">
        {/* Payment Confirmation Section */}
        <div className="payment-confirmation-card">
          <div className="payment-success-animation">
            <div className="success-check-circle">
              <CheckIcon />
            </div>
            <div className="success-rings">
              <div className="ring ring-1"></div>
              <div className="ring ring-2"></div>
              <div className="ring ring-3"></div>
            </div>
          </div>
          
          <div className="payment-confirmation-content">
            <h1 className="payment-success-title">
              <SparkleIcon />
              Payment <span className="gradient-text">Successful!</span>
            </h1>
            <p className="payment-success-message">
              Your payment has been processed successfully. Your order is now being prepared!
            </p>
            
            <div className="payment-details-card">
              <div className="payment-detail-row">
                <div className="payment-detail-label">
                  <CreditCardIcon />
                  <span>Payment Method</span>
                </div>
                <div className="payment-detail-value">Card ending in {cardLast4}</div>
              </div>
              <div className="payment-detail-row">
                <div className="payment-detail-label">
                  <LockIcon />
                  <span>Order Number</span>
                </div>
                <div className="payment-detail-value">{orderNumber}</div>
              </div>
              <div className="payment-detail-row payment-total">
                <div className="payment-detail-label">Amount Paid</div>
                <div className="payment-detail-value gradient-text">${totalAmount.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Confirmation Section */}
        <div className="order-confirmation-card">
          <div className="confirmation-icon">✓</div>
          <h2 className="order-title">Order <span className="gradient-text">Confirmed!</span></h2>
          <p className="confirmation-message">Thank you for your order! Your order #{orderNumber} has been confirmed.</p>
          <div className="confirmation-details">
            <div className="detail-item">
              <span className="detail-label">Order Date:</span>
              <span className="detail-value">{orderDate}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Order Type:</span>
              <span className="detail-value">{order.orderType === 'delivery' ? 'Delivery' : 'Restaurant'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Estimated delivery time:</span>
              <span className="detail-value">30-45 minutes</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Order total:</span>
              <span className="detail-value gradient-text">${totalAmount.toFixed(2)}</span>
            </div>
          </div>
          <div className="confirmation-actions" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
            <button 
              onClick={handleDownloadReceipt}
              className="btn btn-modern btn-primary"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            >
              <DownloadIcon />
              <span>Download PDF Receipt</span>
            </button>
            <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
              <Link to={`/${routes.customerDashboard}`} className="btn btn-modern btn-white" style={{ flex: 1 }}>Track Order</Link>
              <Link to={`/${routes.menu}`} className="btn btn-modern btn-white" style={{ flex: 1 }}>Continue Shopping</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderConfirmation










