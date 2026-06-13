// src/pages/NotFoundPage.jsx
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div style={{
      minHeight: '70vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 16, padding: '40px 20px', textAlign: 'center',
    }}>
      <div style={{ fontSize: 64 }}>📦</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 800, color: 'var(--muted)' }}>
        404
      </h1>
      <p style={{ color: 'var(--muted)', fontSize: 15 }}>
        This page doesn't exist. Maybe it was out of stock? 😄
      </p>
      <Link
        to="/"
        style={{
          background: 'var(--blue)', color: '#fff',
          borderRadius: 8, padding: '11px 24px',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15,
        }}
      >
        Back to Shop
      </Link>
    </div>
  )
}
