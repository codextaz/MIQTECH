// src/components/shop/ProductCard.jsx
import { useState } from 'react'
import { useCart } from '../../lib/CartContext'
import { Badge } from '../layout/UI'

export default function ProductCard({ product }) {
  const { dispatch } = useCart()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    dispatch({ type: 'ADD', product })
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  return (
    <div
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '18px 16px',
        display: 'flex', flexDirection: 'column', gap: 10,
        transition: 'transform 0.18s, border-color 0.18s',
        animation: 'fadeIn 0.3s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)'
        e.currentTarget.style.borderColor = 'var(--blue)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'none'
        e.currentTarget.style.borderColor = 'var(--border)'
      }}
    >
      {/* Name + Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <span style={{
          fontFamily: 'var(--font-display)', fontWeight: 700,
          fontSize: 15, lineHeight: 1.25, flex: 1,
        }}>
          {product.name}
        </span>
        {product.badge && <Badge label={product.badge} />}
      </div>

      {/* Specs */}
      <p style={{ color: 'var(--muted)', fontSize: 12, lineHeight: 1.55, margin: 0 }}>
        {product.specs}
      </p>

      {/* Price */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 21, color: 'var(--green)' }}>
          ${Number(product.price).toFixed(2)}
        </span>
        {product.original_price && (
          <span style={{ color: 'var(--muted)', fontSize: 13, textDecoration: 'line-through' }}>
            ${Number(product.original_price).toFixed(2)}
          </span>
        )}
      </div>

      {/* Add button */}
      <button
        onClick={handleAdd}
        style={{
          background: added ? 'var(--green)' : 'var(--blue)',
          color: '#fff', border: 'none', borderRadius: 8,
          padding: '9px 0',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
          letterSpacing: 0.4, cursor: 'pointer',
          transition: 'background 0.2s',
        }}
      >
        {added ? '✓ Added to Cart' : 'Add to Cart'}
      </button>
    </div>
  )
}
