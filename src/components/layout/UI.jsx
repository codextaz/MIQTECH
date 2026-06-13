// src/components/layout/UI.jsx
// Shared primitive components used across the app

export function Spinner({ size = 20, color = 'var(--blue)' }) {
  return (
    <span style={{
      display: 'inline-block',
      width: size, height: size,
      border: `2px solid ${color}33`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  )
}

export function Badge({ label }) {
  const map = {
    PROMO:   { bg: 'var(--amber)',  color: '#000' },
    HOT:     { bg: 'var(--red)',    color: '#fff' },
    DEAL:    { bg: 'var(--green)',  color: '#000' },
    NEW:     { bg: 'var(--blue)',   color: '#fff' },
  }
  const style = map[label] || { bg: 'var(--border)', color: 'var(--muted)' }
  return (
    <span style={{
      background: style.bg, color: style.color,
      fontSize: 9, fontWeight: 800, letterSpacing: 1,
      padding: '2px 7px', borderRadius: 4,
      fontFamily: 'var(--font-display)',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  )
}

export function Button({
  children, onClick, variant = 'primary',
  disabled = false, fullWidth = false,
  size = 'md', style: extraStyle = {}, type = 'button',
}) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, border: 'none', borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-display)', fontWeight: 700,
    letterSpacing: 0.4, cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'background 0.18s, transform 0.12s',
    width: fullWidth ? '100%' : undefined,
    ...(size === 'sm'  ? { fontSize: 13, padding: '7px 14px' } : {}),
    ...(size === 'md'  ? { fontSize: 15, padding: '11px 22px' } : {}),
    ...(size === 'lg'  ? { fontSize: 17, padding: '14px 28px' } : {}),
  }
  const variants = {
    primary:   { background: 'var(--blue)',     color: '#fff' },
    secondary: { background: 'var(--card)',      color: 'var(--text)', border: '1px solid var(--border)' },
    green:     { background: 'var(--wa-green)',  color: '#fff' },
    danger:    { background: 'var(--red)',       color: '#fff' },
    ghost:     { background: 'transparent',      color: 'var(--muted)' },
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...variants[variant], ...extraStyle }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none' }}
    >
      {children}
    </button>
  )
}

export function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0.5 }}>
          {label}
        </label>
      )}
      <input
        {...props}
        style={{
          background: 'var(--card)',
          border: `1px solid ${error ? 'var(--red)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '11px 14px',
          color: 'var(--text)',
          width: '100%',
          ...props.style,
        }}
      />
      {error && <span style={{ fontSize: 12, color: 'var(--red)' }}>{error}</span>}
    </div>
  )
}

export function Card({ children, style: extraStyle = {}, hoverable = false }) {
  return (
    <div
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: 20,
        transition: hoverable ? 'transform 0.18s, border-color 0.18s' : undefined,
        ...extraStyle,
      }}
      onMouseEnter={hoverable ? e => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.borderColor = 'var(--blue)'
      } : undefined}
      onMouseLeave={hoverable ? e => {
        e.currentTarget.style.transform = 'none'
        e.currentTarget.style.borderColor = 'var(--border)'
      } : undefined}
    >
      {children}
    </div>
  )
}

export function Divider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0' }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      {label && <span style={{ color: 'var(--muted)', fontSize: 12 }}>{label}</span>}
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  )
}

export function Alert({ type = 'error', message }) {
  if (!message) return null
  const colors = {
    error:   { bg: '#2D1010', border: 'var(--red)',   text: '#FF8080' },
    success: { bg: '#0D2D1A', border: 'var(--green)', text: '#7EFFA8' },
    info:    { bg: '#0D1D3A', border: 'var(--blue)',  text: '#80B3FF' },
  }
  const c = colors[type]
  return (
    <div style={{
      background: c.bg, border: `1px solid ${c.border}`,
      borderRadius: 'var(--radius-sm)', padding: '10px 14px',
      color: c.text, fontSize: 13, lineHeight: 1.5,
    }}>
      {message}
    </div>
  )
}
