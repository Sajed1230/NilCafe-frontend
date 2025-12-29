// Route mapping: readable routes to encoded hash routes
export const routes = {
  home: 'a8f9d3',
  menu: 'b7k2m4',
  cart: 'c5n8p1',
  login: 'x92kd1',
  orderConfirmation: 'd3q6r9',
  customerDashboard: 'e4s7t2',
  staffDashboard: 'f5u8v3',
  deliveryDashboard: 'g6w9x4',
  adminDashboard: 'h7y0z5'
}

// Reverse mapping: encoded routes to readable routes
export const routeMap = {
  'a8f9d3': '/',
  'b7k2m4': '/menu',
  'c5n8p1': '/cart',
  'x92kd1': '/login',
  'd3q6r9': '/order-confirmation',
  'e4s7t2': '/customer-dashboard',
  'f5u8v3': '/staff-dashboard',
  'g6w9x4': '/delivery-dashboard',
  'h7y0z5': '/admin-dashboard'
}

// Helper function to get encoded route
export const getEncodedRoute = (readableRoute) => {
  const routeMap = {
    '/': routes.home,
    '/menu': routes.menu,
    '/cart': routes.cart,
    '/login': routes.login,
    '/order-confirmation': routes.orderConfirmation,
    '/customer-dashboard': routes.customerDashboard,
    '/staff-dashboard': routes.staffDashboard,
    '/delivery-dashboard': routes.deliveryDashboard,
    '/admin-dashboard': routes.adminDashboard
  }
  return routeMap[readableRoute] || readableRoute
}

// Helper function to get readable route from encoded hash
export const getReadableRoute = (encodedRoute) => {
  return routeMap[encodedRoute] || encodedRoute
}

// Helper function to check if current route matches
export const isRouteActive = (currentHash, readableRoute) => {
  const encoded = getEncodedRoute(readableRoute)
  return currentHash === `#${encoded}` || currentHash === readableRoute
}

