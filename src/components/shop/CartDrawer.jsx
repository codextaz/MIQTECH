// src/components/shop/CartDrawer.jsx
import { useState } from 'react'
import { useCart } from '../../lib/CartContext'
import { useAuth } from '../../lib/AuthContext'
import { buildCartWhatsAppUrl, POINTS } from '../../lib/constants'
import { Button } from '../layout/UI'

export default function CartDrawer({ onClose }) {
  const { cart, dispatch, total } = useCart()
  const { loyalty } = useAuth()
  const [note, setNote]           = useState('')
  const [redeemPoints, setRedeem] = useState(false)

  const availablePoints  = loyalty?.points ?? 0
  const maxRedeemPoints  = Math.min(availablePoints, Math.floor(total * POINTS.REDEEM_RATE))
  const redeemDiscount   = redeemPoints ? (maxRedeemPoints / POINTS.REDEEM_RATE) : 0
  const finalTotal       = Math.max(0, total - redeemDiscount)
  const itemCount        = cart.reduce((s, i) => s + i.qty, 0)

  function checkout() {
    if (!cart.length) return
    const url = buildCartWhatsAppUrl(cart, note)
    window.open(url, '_blank')
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      display: 'flex', justifyContent: 'flex-end',
    }}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)' }}
      />

      {/* Drawer */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: 'min(400px, 100vw)',
        background: 'var(--navy)',
        borderLeft: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        height: '100%',
        animation: 'slideIn 0.22s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '18px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20 }}>
            Cart {itemCount > 0 && <span style={{ color: 'var(--muted)', fontSize: 15 }}>({itemCount})</span>}
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 22 }}>✕</button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--muted)', marginTop: 60, lineHeight: 2 }}>
              <div style={{ fontSize: 36 }}>🛍️</div>
              Your cart is empty.<br />
              Browse products and tap <em>Add to Cart</em>.
            </div>
          ) : cart.map(item => (
            <CartItem key={item.id} item={item} dispatch={dispatch} />
          ))}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div style={{ padding: 20, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Notes */}
            <textarea
              placeholder="Order notes (e.g. specific colour, delivery address)..."
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 8, padding: '10px 12px', color: 'var(--text)',
                resize: 'none', fontSize: 13,
              }}
            />

            {/* Loyalty redeem toggle */}
            {loyalty && availablePoints >= POINTS.REDEEM_RATE && (
              <label style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 8, padding: '10px 14px', cursor: 'pointer',
              }}>
                <input
                  type="checkbox"
                  checked={redeemPoints}
                  onChange={e => setRedeem(e.target.checked)}
                  style={{ accentColor: 'var(--green)', width: 16, height: 16 }}
                />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                    Redeem {maxRedeemPoints.toLocaleString()} points
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--green)' }}>
                    Save ${redeemDiscount.toFixed(2)} on this order
                  </div>
                </div>
              </label>
            )}

            {/* Totals */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {redeemPoints && (
                <>
                  <Row label="Subtotal" value={`$${total.toFixed(2)}`} />
                  <Row label="Points discount" value={`-$${redeemDiscount.toFixed(2)}`} color="var(--green)" />
                </>
              )}
              <Row label="Total" value={`$${finalTotal.toFixed(2)}`} bold />
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                You'll earn ~{Math.floor(finalTotal * POINTS.PER_DOLLAR).toLocaleString()} points on this order
              </div>
            </div>

            {/* CTA */}
            <Button variant="green" fullWidth size="lg" onClick={checkout}>
              <span style={{ fontSize: 18 }}>💬</span> Order via WhatsApp
            </Button>

            <button
              onClick={() => dispatch({ type: 'CLEAR' })}
              style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, cursor: 'pointer' }}
            >
              Clear cart
            </button>

            <p style={{ color: 'var(--muted)', fontSize: 11, textAlign: 'center', lineHeight: 1.6 }}>
              Opens WhatsApp with your order pre-filled. Our team confirms availability and arranges payment.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function CartItem({ item, dispatch }) {
  return (
    <div style={{
      background: 'var(--card)', borderRadius: 10,
      border: '1px solid var(--border)',
      padding: '12px 14px',
      display: 'flex', gap: 12, alignItems: 'center',
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 2 }}>
          {item.name}
        </div>
        <div style={{ color: 'var(--green)', fontWeight: 600, fontSize: 13 }}>
          ${Number(item.price).toFixed(2)}
        </div>
      </div>

      {/* Qty controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <QtyBtn onClick={() => dispatch({ type: 'UPDATE_QTY', id: item.id, qty: item.qty - 1 })}>−</QtyBtn>
        <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 600, fontSize: 14 }}>{item.qty}</span>
        <QtyBtn onClick={() => dispatch({ type: 'UPDATE_QTY', id: item.id, qty: item.qty + 1 })}>+</QtyBtn>
      </div>

      <button
        onClick={() => dispatch({ type: 'REMOVE', id: item.id })}
        style={{ background: 'none', border: 'none', color: 'var(--red)', fontSize: 16, paddingLeft: 6 }}
      >
        ✕
      </button>
    </div>
  )
}

function QtyBtn({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 28, height: 28, borderRadius: 6,
        background: 'var(--card-hover)', border: '1px solid var(--border)',
        color: 'var(--text)', fontSize: 16, fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {children}
    </button>
  )
}

function Row({ label, value, bold, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</span>
      <span style={{
        fontSize: bold ? 17 : 13,
        fontWeight: bold ? 800 : 500,
        fontFamily: bold ? 'var(--font-display)' : undefined,
        color: color || 'var(--text)',
      }}>
        {value}
      </span>
    </div>
  )
}
