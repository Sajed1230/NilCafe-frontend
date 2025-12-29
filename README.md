# NileCafe - React + Vite Project

A modern café web application built with React and Vite.

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
NileCafe/
├── public/
│   └── bacground.peg          # Background image
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Navigation header
│   │   └── Footer.jsx          # Footer component
│   ├── pages/
│   │   ├── Home.jsx            # Home page
│   │   ├── Menu.jsx            # Menu page
│   │   ├── Cart.jsx            # Cart & Checkout page
│   │   ├── Login.jsx           # Login/Signup page
│   │   ├── OrderConfirmation.jsx
│   │   ├── CustomerDashboard.jsx
│   │   ├── StaffDashboard.jsx
│   │   ├── DeliveryDashboard.jsx
│   │   └── AdminDashboard.jsx
│   ├── App.jsx                 # Main app component with routing
│   ├── main.jsx                # Entry point
│   └── styles.css              # Global styles
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Features

- 🏠 Home page with hero section
- 📋 Menu page with product categories
- 🛒 Shopping cart with delivery/pickup options
- 👤 User authentication (password-free)
- 📊 Multiple dashboards (Customer, Staff, Delivery, Admin)
- 🎨 Modern UI with smooth animations
- 📱 Responsive design

## Technologies

- React 18
- React Router DOM
- Vite
- CSS3

## Routes

- `/` - Home page
- `/menu` - Menu page
- `/cart` - Cart & Checkout
- `/login` - Login/Signup
- `/order-confirmation` - Order confirmation
- `/customer-dashboard` - Customer dashboard
- `/staff-dashboard` - Staff dashboard
- `/delivery-dashboard` - Delivery dashboard
- `/admin-dashboard` - Admin dashboard






