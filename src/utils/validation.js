// Client-side Input Validation Utilities

/**
 * Sanitize string input
 */
export const sanitizeString = (str) => {
  if (typeof str !== 'string') return ''
  
  return str
    .trim()
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .slice(0, 1000) // Limit length
}

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim().toLowerCase())
}

/**
 * Validate phone number
 */
export const validatePhone = (phone) => {
  if (!phone || typeof phone !== 'string') return false
  const phoneRegex = /^[\d\s\-()]+$/
  return phoneRegex.test(phone.trim()) && phone.replace(/\D/g, '').length >= 10
}

/**
 * Validate required field
 */
export const validateRequired = (value) => {
  if (value === null || value === undefined) return false
  if (typeof value === 'string' && !value.trim()) return false
  return true
}

/**
 * Validate number range
 */
export const validateNumberRange = (value, min, max) => {
  const num = Number(value)
  if (isNaN(num)) return false
  return num >= min && num <= max
}

/**
 * Validate string length
 */
export const validateLength = (str, min, max) => {
  if (typeof str !== 'string') return false
  const length = str.trim().length
  return length >= min && length <= max
}

/**
 * Validate MongoDB ObjectId format
 */
export const validateObjectId = (id) => {
  if (!id || typeof id !== 'string') return false
  const objectIdRegex = /^[0-9a-fA-F]{24}$/
  return objectIdRegex.test(id)
}

/**
 * Sanitize form data object
 */
export const sanitizeFormData = (data) => {
  const sanitized = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value)
    } else {
      sanitized[key] = value
    }
  }
  return sanitized
}

/**
 * Validate product data
 */
export const validateProduct = (product) => {
  const errors = {}
  
  if (!validateRequired(product.name)) {
    errors.name = 'Product name is required'
  } else if (!validateLength(product.name, 1, 100)) {
    errors.name = 'Product name must be between 1 and 100 characters'
  }
  
  if (product.price !== undefined) {
    if (!validateNumberRange(product.price, 0.01, 10000)) {
      errors.price = 'Price must be between $0.01 and $10,000'
    }
  }
  
  if (product.category && !['Coffee', 'Tea', 'Juices', 'Snacks', 'Desserts'].includes(product.category)) {
    errors.category = 'Invalid category'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Validate user data
 */
export const validateUser = (user) => {
  const errors = {}
  
  if (!validateRequired(user.name)) {
    errors.name = 'Name is required'
  } else if (!validateLength(user.name, 2, 100)) {
    errors.name = 'Name must be between 2 and 100 characters'
  }
  
  if (!validateRequired(user.email)) {
    errors.email = 'Email is required'
  } else if (!validateEmail(user.email)) {
    errors.email = 'Invalid email format'
  }
  
  if (user.phone && !validatePhone(user.phone)) {
    errors.phone = 'Invalid phone number format'
  }
  
  if (user.role && !['admin', 'staff', 'delivery', 'customer'].includes(user.role)) {
    errors.role = 'Invalid role'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Validate order data
 */
export const validateOrder = (order) => {
  const errors = {}
  
  if (!order.items || !Array.isArray(order.items) || order.items.length === 0) {
    errors.items = 'Order must contain at least one item'
  }
  
  if (!order.orderType || !['delivery', 'restaurant'].includes(order.orderType)) {
    errors.orderType = 'Order type must be delivery or restaurant'
  }
  
  if (order.orderType === 'delivery') {
    if (!validateRequired(order.address)) {
      errors.address = 'Delivery address is required'
    }
    if (!validateRequired(order.email)) {
      errors.email = 'Email is required for delivery orders'
    } else if (!validateEmail(order.email)) {
      errors.email = 'Invalid email format'
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}


