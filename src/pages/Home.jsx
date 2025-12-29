import { Link } from 'react-router-dom'
import { SparkleIcon, CoffeeIcon, DeliveryIcon, StarIcon, LeafIcon, CheckIcon } from '../components/Icons'
import { routes } from '../utils/routes'

function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero modern-hero">
        <div className="hero-background-image"></div>
        <div className="hero-background-overlay"></div>
        <div className="hero-background-pattern"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <SparkleIcon />
            <span>Premium Coffee Experience</span>
          </div>
          <h1 className="hero-title">Savor the Perfect <span className="gradient-text">Brew!</span></h1>
          <p className="hero-description">Experience the finest coffee crafted with passion and care. Every cup tells a story of quality, tradition, and excellence.</p>
          <div className="hero-buttons">
            <Link to={`/${routes.menu}`} className="btn btn-modern btn-white">View Menu</Link>
            <Link to={`/${routes.cart}`} className="btn btn-modern btn-primary">Order Now</Link>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Happy Customers</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Coffee Varieties</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Delivery Service</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features modern-features">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Why Choose Us</span>
            <h2 className="section-title modern-title">What Makes Us <span className="gradient-text">Special</span></h2>
            <p className="section-subtitle">Discover the qualities that set NileCafe apart</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-bg">
                <CoffeeIcon />
              </div>
              <h3>Premium Quality</h3>
              <p>Only the finest coffee beans sourced from around the world</p>
              <Link to={`/${routes.menu}`} className="feature-link">Explore Menu →</Link>
            </div>
            <div className="feature-card">
              <div className="feature-icon-bg">
                <DeliveryIcon />
              </div>
              <h3>Fast Delivery</h3>
              <p>Quick and reliable delivery service available 24/7</p>
              <Link to={`/${routes.cart}`} className="feature-link">Order Now →</Link>
            </div>
            <div className="feature-card">
              <div className="feature-icon-bg">
                <StarIcon />
              </div>
              <h3>Expert Baristas</h3>
              <p>Skilled professionals crafting your perfect cup</p>
              <Link to={`/${routes.menu}`} className="feature-link">Learn More →</Link>
            </div>
            <div className="feature-card">
              <div className="feature-icon-bg">
                <LeafIcon />
              </div>
              <h3>Eco-Friendly</h3>
              <p>Committed to sustainable and environmentally conscious practices</p>
              <Link to={`/${routes.menu}`} className="feature-link">Our Mission →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="modern-why-choose">
        <div className="container">
          <div className="why-choose-content">
            <div className="why-choose-text">
              <span className="section-badge">Our Promise</span>
              <h2 className="section-title modern-title">Why Choose <span className="gradient-text">NileCafe</span></h2>
              <ul className="benefit-list">
                <li className="benefit-item">
                  <span className="benefit-check">
                    <CheckIcon />
                  </span>
                  <span>100% Premium Arabica Beans</span>
                </li>
                <li className="benefit-item">
                  <span className="benefit-check">
                    <CheckIcon />
                  </span>
                  <span>Freshly Roasted Daily</span>
                </li>
                <li className="benefit-item">
                  <span className="benefit-check">
                    <CheckIcon />
                  </span>
                  <span>Customizable Orders</span>
                </li>
                <li className="benefit-item">
                  <span className="benefit-check">
                    <CheckIcon />
                  </span>
                  <span>Loyalty Rewards Program</span>
                </li>
                <li className="benefit-item">
                  <span className="benefit-check">
                    <CheckIcon />
                  </span>
                  <span>24/7 Customer Support</span>
                </li>
              </ul>
            </div>
            <div className="offer-card">
              <div className="offer-badge">Special Offer</div>
              <div className="offer-percentage">20%</div>
              <h3>First Order Discount</h3>
              <p>Get 20% off on your first order when you sign up!</p>
              <Link to={`/${routes.login}`} className="btn btn-modern btn-primary">Sign Up Now</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials modern-testimonials">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Customer Reviews</span>
            <h2 className="section-title modern-title">What Our Customers <span className="gradient-text">Say</span></h2>
            <p className="section-subtitle">Real experiences from our valued customers</p>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="star-rating">⭐⭐⭐⭐⭐</div>
              <p className="testimonial-text">"The best coffee I've ever had! The quality is exceptional and the service is outstanding."</p>
              <div className="testimonial-author">
                <div className="testimonial-avatar">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces" alt="John Doe" />
                </div>
                <div>
                  <h4>John Doe</h4>
                  <p>Regular Customer</p>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="star-rating">⭐⭐⭐⭐⭐</div>
              <p className="testimonial-text">"NileCafe has become my daily ritual. Their delivery is always on time and the coffee is perfect!"</p>
              <div className="testimonial-author">
                <div className="testimonial-avatar">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces" alt="Sarah Miller" />
                </div>
                <div>
                  <h4>Sarah Miller</h4>
                  <p>Loyal Member</p>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="star-rating">⭐⭐⭐⭐⭐</div>
              <p className="testimonial-text">"Amazing variety and quality. The baristas really know their craft. Highly recommended!"</p>
              <div className="testimonial-author">
                <div className="testimonial-avatar">
                  <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=faces" alt="Mike Johnson" />
                </div>
                <div>
                  <h4>Mike Johnson</h4>
                  <p>Coffee Enthusiast</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home

