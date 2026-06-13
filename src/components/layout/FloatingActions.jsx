// src/components/layout/FloatingActions.jsx
import { BRAND } from '../../lib/constants'
import { useCart } from '../../lib/CartContext'

export default function FloatingActions({ onCartOpen }) {
  const { itemCount, total } = useCart()

  if (itemCount > 0) {
    return (
      <button
        onClick={onCartOpen}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 300,
          background: 'var(--wa-green)', border: 'none', borderRadius: 30,
          padding: '14px 22px', color: '#fff',
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15,
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 8,
          boxShadow: '0 4px 20px rgba(37,211,102,0.45)',
          transition: 'transform 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'none'}
      >
        🛍️ {itemCount} item{itemCount !== 1 ? 's' : ''} — ${total.toFixed(2)}
      </button>
    )
  }

  return (
    <a
      href={`https://wa.me/${BRAND.phone1}`}
      target="_blank"
      rel="noreferrer"
      title="Chat on WhatsApp"
      style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 300,
        background: 'var(--wa-green)', borderRadius: '50%',
        width: 58, height: 58,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 26, textDecoration: 'none',
        animation: 'waPulse 2.5s infinite',
      }}
    >
      💬
    </a>
  )
}
