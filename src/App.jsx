// src/App.jsx
import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext'
import { CartProvider } from './lib/CartContext'

import Navbar          from './components/layout/Navbar'
import Footer          from './components/layout/Footer'
import FloatingActions from './components/layout/FloatingActions'
import CartDrawer      from './components/shop/CartDrawer'

import StorePage    from './pages/StorePage'
import LoginPage    from './pages/LoginPage'
import AmazonPage   from './pages/AmazonPage'
import LoyaltyPage  from './pages/LoyaltyPage'
import AccountPage  from './pages/AccountPage'
import AdminPage    from './pages/AdminPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </AuthProvider>
  )
}

function AppShell() {
  const [cartOpen, setCartOpen] = useState(false)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar onCartOpen={() => setCartOpen(true)} />

      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/"        element={<StorePage />}   />
          <Route path="/login"   element={<LoginPage />}   />
          <Route path="/amazon"  element={<AmazonPage />}  />
          <Route path="/loyalty" element={<LoyaltyPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/admin"   element={<AdminPage />}   />
          <Route path="*"        element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />

      <FloatingActions onCartOpen={() => setCartOpen(true)} />

      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </div>
  )
}
