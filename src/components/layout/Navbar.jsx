// src/components/layout/Navbar.jsx
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { useCart } from '../../lib/CartContext'
import { POINTS } from '../../lib/constants'

export default function Navbar({ onCartOpen }) {
  const { user, profile, loyalty, isAdmin, signOut } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const tier = POINTS.TIERS.find(t => t.name === loyalty?.tier) || POINTS.TIERS[0]

  async function handleSignOut() {
    await signOut()
    navigate('/')
    setMenuOpen(false)
  }

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      background: 'rgba(13,27,42,0.97)',
      backdropFilter: 'blur(14px)',
      borderBottom: '1px solid var(--border)',
      height: 60,
      display: 'flex', alignItems: 'center',
      padding: '0 20px', gap: 12,
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8,
          background: 'var(--blue)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, color: '#fff',
        }}>MT</div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20 }}>
          MiQ <span style={{ color: 'var(--green)' }}>TECH</span>
        </span>
      </Link>

      <div style={{ flex: 1 }} />

      {/* Nav links — desktop */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <NavLink to="/" current={location.pathname}>Shop</NavLink>
        <NavLink to="/amazon" current={location.pathname}>Amazon Import</NavLink>
        {isAdmin && <NavLink to="/admin" current={location.pathname}>Admin</NavLink>}
      </div>

      <div style={{ flex: 1 }} />

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Cart */}
        <button
          onClick={onCartOpen}
          style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '7px 14px',
            color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 6,
            fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14,
            position: 'relative',
          }}
        >
          🛍️
          {itemCount > 0 && (
            <span style={{
              background: 'var(--green)', color: '#000',
              borderRadius: '50%', width: 18, height: 18,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, fontWeight: 800,
            }}>{itemCount}</span>
          )}
        </button>

        {/* User menu */}
        {user ? (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen(o => !o)}
              style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 8, padding: '7px 12px',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              <span style={{ fontSize: 16 }}>{tier.icon}</span>
              <span style={{ color: 'var(--text)', fontSize: 13, fontWeight: 600, maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile?.full_name?.split(' ')[0] || 'Account'}
              </span>
              <span style={{ color: 'var(--muted)', fontSize: 10 }}>▾</span>
            </button>

            {menuOpen && (
              <>
                <div
                  onClick={() => setMenuOpen(false)}
                  style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                />
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: 'var(--card)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)', width: 200,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)', zIndex: 11,
                  overflow: 'hidden',
                }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>Loyalty Balance</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: tier.color }}>
                      {loyalty?.points?.toLocaleString() ?? 0} pts
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{tier.icon} {tier.name} member</div>
                  </div>
                  {[
                    { label: '👤 My Account', to: '/account' },
                    { label: '🎁 Loyalty & Points', to: '/loyalty' },
                    ...(isAdmin ? [{ label: '⚙️ Admin Panel', to: '/admin' }] : []),
                  ].map(item => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      style={{
                        display: 'block', padding: '10px 16px',
                        color: 'var(--text)', fontSize: 13, fontWeight: 500,
                        borderBottom: '1px solid var(--border)',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--card-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <button
                    onClick={handleSignOut}
                    style={{
                      width: '100%', padding: '10px 16px', background: 'none',
                      border: 'none', color: 'var(--red)', fontSize: 13,
                      fontWeight: 500, textAlign: 'left', cursor: 'pointer',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--card-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    🚪 Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            style={{
              background: 'var(--blue)', color: '#fff', borderRadius: 8,
              padding: '8px 16px', fontSize: 14, fontWeight: 700,
              fontFamily: 'var(--font-display)', letterSpacing: 0.3,
            }}
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  )
}

function NavLink({ to, current, children }) {
  const active = current === to
  return (
    <Link
      to={to}
      style={{
        padding: '6px 12px', borderRadius: 6, fontSize: 14, fontWeight: 500,
        color: active ? 'var(--text)' : 'var(--muted)',
        background: active ? 'var(--card)' : 'transparent',
        transition: 'color 0.15s, background 0.15s',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.color = 'var(--text)' }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.color = 'var(--muted)' }}
    >
      {children}
    </Link>
  )
}
