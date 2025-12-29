import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

function PageTransition({ children }) {
  const location = useLocation()
  const [displayLocation, setDisplayLocation] = useState(location)
  const [transitionStage, setTransitionStage] = useState('entering')

  useEffect(() => {
    if (location.pathname !== displayLocation.pathname) {
      setTransitionStage('exiting')
    }
  }, [location.pathname, displayLocation.pathname])

  useEffect(() => {
    if (transitionStage === 'exiting') {
      const timer = setTimeout(() => {
        setDisplayLocation(location)
        setTransitionStage('entering')
        // Scroll to top on page change
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [transitionStage, location])

  // Scroll to top when entering a new page
  useEffect(() => {
    if (transitionStage === 'entering') {
      const timer = setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [transitionStage])

  // Get page-specific transition class based on pathname
  const getPageTransitionClass = () => {
    const path = displayLocation.pathname
    if (path === '/') return 'page-transition-home'
    if (path === '/menu') return 'page-transition-menu'
    if (path === '/cart') return 'page-transition-cart'
    if (path === '/login') return 'page-transition-login'
    if (path === '/order-confirmation') return 'page-transition-confirmation'
    if (path.includes('dashboard')) return 'page-transition-dashboard'
    return 'page-transition-default'
  }

  return (
    <div className={`page-transition-wrapper ${getPageTransitionClass()} ${transitionStage}`}>
      {children}
    </div>
  )
}

export default PageTransition

