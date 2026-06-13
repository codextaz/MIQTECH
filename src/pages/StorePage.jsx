// src/pages/StorePage.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { CATEGORIES } from '../lib/constants'
import ProductCard from '../components/shop/ProductCard'
import { Spinner } from '../components/layout/UI'

export default function StorePage() {
  const [products,  setProducts]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [activeTab, setActiveTab] = useState('Laptops')
  const [search,    setSearch]    = useState('')

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .eq('in_stock', true)
      .order('sort_order')
      .then(({ data, error }) => { 
        if (error) {
          console.error('❌ Error loading products:', error)
        } else {
          console.log('✅ Loaded', data?.length || 0, 'products')
        }
        setProducts(data || [])
        setLoading(false) 
      })
  }, [])

  const filtered = search.trim()
    ? products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.specs?.toLowerCase().includes(search.toLowerCase())
      )
    : products.filter(p => p.category === activeTab)

  return (
    <div>
      {/* Hero */}
      <section style={{
        padding: '56px 20px 48px',
        background: 'linear-gradient(135deg, var(--navy) 0%, #0F2540 60%, var(--navy) 100%)',
        borderBottom: '1px solid var(--border)',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -60, left: '50%', transform: 'translateX(-50%)',
          width: 500, height: 300, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(43,107,230,0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{ position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(43,107,230,0.12)', border: '1px solid rgba(43,107,230,0.3)',
            borderRadius: 20, padding: '4px 14px', marginBottom: 18,
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)', display: 'inline-block', boxShadow: '0 0 8px var(--green)' }} />
            <span style={{ color: 'var(--blue)', fontSize: 12, fontWeight: 600, letterSpacing: 1, fontFamily: 'var(--font-display)' }}>
              BULAWAYO'S TRUSTED SUPPLIER
            </span>
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontWeight: 800,
            fontSize: 'clamp(30px, 7vw, 52px)', margin: '0 0 14px', lineHeight: 1.1,
          }}>
            Innovate with us.<br />
            <span style={{ color: 'var(--blue)' }}>Premium Gadgets,</span>{' '}
            <span style={{ color: 'var(--green)' }}>Local Prices.</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 15, maxWidth: 480, margin: '0 auto 28px', lineHeight: 1.7 }}>
            Neat boxed A++ grade laptops, accessories, Smart TVs, and Amazon imports — delivered across Zimbabwe.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#catalog" style={{
              background: 'var(--blue)', color: '#fff',
              borderRadius: 10, padding: '12px 28px',
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15,
            }}>Browse Products</a>
            <a href="/amazon" style={{
              background: 'transparent', color: 'var(--text)',
              border: '1px solid var(--border)', borderRadius: 10,
              padding: '12px 28px',
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15,
            }}>🛒 Amazon Imports</a>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <div style={{
        background: 'var(--card)', borderBottom: '1px solid var(--border)',
        padding: '12px 20px',
        display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '8px 28px',
      }}>
        {[
          ['✅', 'Registered Business'],
          ['📍', 'Mership House, Bulawayo'],
          ['🚚', 'Nationwide Delivery'],
          ['💎', 'A++ Grade Stock'],
          ['🎁', 'Loyalty Points'],
        ].map(([icon, label]) => (
          <span key={label} style={{ color: 'var(--muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}>
            {icon} {label}
          </span>
        ))}
      </div>

      {/* Catalog */}
      <section id="catalog" style={{ padding: '36px 20px', maxWidth: 1120, margin: '0 auto' }}>
        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, pointerEvents: 'none' }}>🔍</span>
          <input
            placeholder="Search products, specs..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '12px 14px 12px 42px',
              color: 'var(--text)', fontSize: 14,
            }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', color: 'var(--muted)', fontSize: 18, cursor: 'pointer',
            }}>✕</button>
          )}
        </div>

        {/* Category tabs */}
        {!search && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
            {CATEGORIES.map(cat => {
              const count = products.filter(p => p.category === cat).length
              const active = activeTab === cat
              return (
                <button key={cat} onClick={() => setActiveTab(cat)} style={{
                  background: active ? 'var(--blue)' : 'var(--card)',
                  color: active ? '#fff' : 'var(--muted)',
                  border: `1px solid ${active ? 'var(--blue)' : 'var(--border)'}`,
                  borderRadius: 8, padding: '8px 16px',
                  fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
                  whiteSpace: 'nowrap', cursor: 'pointer', transition: 'all 0.15s',
                }}>
                  {cat} <span style={{ opacity: 0.65, fontSize: 11 }}>({count})</span>
                </button>
              )
            })}
          </div>
        )}

        {search && (
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 18 }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
          </p>
        )}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={36} /></div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: 16,
          }}>
            {filtered.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '60px 20px', fontSize: 14 }}>
            No products found.{search ? ' Try a different search.' : ''}
          </div>
        )}
      </section>
    </div>
  )
}
