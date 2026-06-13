// src/pages/AdminPage.jsx
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import { CATEGORIES } from '../lib/constants'
import { Button, Input, Alert, Spinner, Badge } from '../components/layout/UI'

export default function AdminPage() {
  const { isAdmin, loading: authLoading } = useAuth()
  const [tab, setTab] = useState('products')

  if (authLoading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spinner size={36} /></div>
  if (!isAdmin)    return <Navigate to="/" replace />

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--muted)', letterSpacing: 1 }}>ADMIN PANEL</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800 }}>MiQ TECH Control Centre</h1>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {[
          { key: 'products', label: '📦 Products' },
          { key: 'add',      label: '➕ Add Product' },
          { key: 'points',   label: '🎁 Award Points' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '10px 16px', fontSize: 14, fontWeight: 600,
            color: tab === t.key ? 'var(--text)' : 'var(--muted)',
            borderBottom: tab === t.key ? '2px solid var(--blue)' : '2px solid transparent',
            marginBottom: -1, transition: 'color 0.15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'products' && <ProductsTab />}
      {tab === 'add'      && <AddProductTab onSave={() => setTab('products')} />}
      {tab === 'points'   && <PointsTab />}
    </div>
  )
}

// ── Products tab ──────────────────────────────────────────────
function ProductsTab() {
  const [products,  setProducts]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [editing,   setEditing]   = useState(null)  // product being edited inline
  const [saving,    setSaving]    = useState(false)
  const [msg,       setMsg]       = useState('')

  async function load() {
    const { data } = await supabase.from('products').select('*').order('category').order('sort_order')
    setProducts(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function saveEdit() {
    setSaving(true)
    const { error } = await supabase.from('products').update({
      name:           editing.name,
      specs:          editing.specs,
      price:          Number(editing.price),
      original_price: editing.original_price ? Number(editing.original_price) : null,
      badge:          editing.badge || null,
      in_stock:       editing.in_stock,
      stock_qty:      editing.stock_qty ? Number(editing.stock_qty) : null,
    }).eq('id', editing.id)
    setSaving(false)
    if (error) { setMsg('Error: ' + error.message); return }
    setMsg('Product updated.')
    setEditing(null)
    load()
    setTimeout(() => setMsg(''), 3000)
  }

  async function toggleStock(product) {
    await supabase.from('products').update({ in_stock: !product.in_stock }).eq('id', product.id)
    load()
  }

  async function deleteProduct(id) {
    if (!confirm('Delete this product? This cannot be undone.')) return
    await supabase.from('products').delete().eq('id', id)
    load()
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner /></div>

  return (
    <div>
      {msg && <Alert type="success" message={msg} />}
      <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {products.map(p => (
          editing?.id === p.id
            ? <EditRow key={p.id} editing={editing} setEditing={setEditing} onSave={saveEdit} saving={saving} />
            : <ProductRow key={p.id} product={p} onEdit={() => setEditing({ ...p })} onToggle={() => toggleStock(p)} onDelete={() => deleteProduct(p.id)} />
        ))}
      </div>
    </div>
  )
}

function ProductRow({ product, onEdit, onToggle, onDelete }) {
  return (
    <div style={{
      background: 'var(--card)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '12px 16px',
      display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 12, alignItems: 'center',
      opacity: product.in_stock ? 1 : 0.5,
    }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{product.name}</span>
          {product.badge && <Badge label={product.badge} />}
          <span style={{ fontSize: 11, color: 'var(--muted)', background: 'var(--border)', borderRadius: 4, padding: '1px 6px' }}>
            {product.category}
          </span>
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 12 }}>{product.specs}</div>
        <div style={{ color: 'var(--green)', fontWeight: 700, fontSize: 14, marginTop: 2 }}>
          ${Number(product.price).toFixed(2)}
          {product.original_price && <span style={{ color: 'var(--muted)', fontSize: 12, textDecoration: 'line-through', marginLeft: 6 }}>${product.original_price}</span>}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={onToggle} style={{
          background: product.in_stock ? 'rgba(62,200,120,0.15)' : 'rgba(229,57,53,0.15)',
          border: `1px solid ${product.in_stock ? 'var(--green)' : 'var(--red)'}`,
          color: product.in_stock ? 'var(--green)' : 'var(--red)',
          borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer',
        }}>
          {product.in_stock ? 'In Stock' : 'Out of Stock'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="secondary" size="sm" onClick={onEdit}>Edit</Button>
        <Button variant="danger"    size="sm" onClick={onDelete}>Delete</Button>
      </div>
    </div>
  )
}

function EditRow({ editing, setEditing, onSave, saving }) {
  const set = field => e => setEditing(prev => ({ ...prev, [field]: e.target.value }))
  const BADGES = ['', 'PROMO', 'HOT', 'DEAL', 'NEW']

  return (
    <div style={{
      background: 'rgba(43,107,230,0.08)', border: '1px solid var(--blue)',
      borderRadius: 10, padding: 16,
      display: 'flex', flexDirection: 'column', gap: 12,
    }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--blue)' }}>Editing: {editing.name}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Input label="Name"           value={editing.name}           onChange={set('name')} />
        <Input label="Category"       value={editing.category}       onChange={set('category')} />
        <Input label="Price ($)"      value={editing.price}          onChange={set('price')}    type="number" />
        <Input label="Original Price" value={editing.original_price || ''} onChange={set('original_price')} type="number" />
      </div>
      <Input label="Specs" value={editing.specs || ''} onChange={set('specs')} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>BADGE</label>
          <select value={editing.badge || ''} onChange={set('badge')} style={{
            width: '100%', background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 6, padding: '11px 14px', color: 'var(--text)',
          }}>
            {BADGES.map(b => <option key={b} value={b}>{b || '(none)'}</option>)}
          </select>
        </div>
        <Input label="Stock Qty (blank = untracked)" value={editing.stock_qty || ''} onChange={set('stock_qty')} type="number" />
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <Button variant="primary" size="sm" onClick={onSave} disabled={saving}>
          {saving ? <Spinner size={14} color="#fff" /> : 'Save Changes'}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
      </div>
    </div>
  )
}

// ── Add product tab ───────────────────────────────────────────
function AddProductTab({ onSave }) {
  const blank = { name: '', category: 'Laptops', specs: '', price: '', original_price: '', badge: '', in_stock: true }
  const [form,    setForm]    = useState(blank)
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')
  const [error,   setError]   = useState('')

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }))

  async function handleAdd() {
    if (!form.name || !form.price) { setError('Name and price are required.'); return }
    setSaving(true); setError('')
    const { error } = await supabase.from('products').insert({
      name:           form.name,
      category:       form.category,
      specs:          form.specs,
      price:          Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      badge:          form.badge || null,
      in_stock:       form.in_stock,
    })
    setSaving(false)
    if (error) { setError(error.message); return }
    setMsg('Product added!')
    setForm(blank)
    setTimeout(() => { setMsg(''); onSave() }, 1500)
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <Alert type="error"   message={error} />
      <Alert type="success" message={msg}   />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Input label="Product Name *" value={form.name} onChange={set('name')} placeholder="Dell 7480" />
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>CATEGORY *</label>
            <select value={form.category} onChange={set('category')} style={{
              width: '100%', background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '11px 14px', color: 'var(--text)',
            }}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <Input label="Specs" value={form.specs} onChange={set('specs')} placeholder="Core i5 • 8GB RAM • 256GB SSD" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
          <Input label="Price ($) *" value={form.price} onChange={set('price')} type="number" placeholder="200" />
          <Input label="Original Price ($)" value={form.original_price} onChange={set('original_price')} type="number" placeholder="250" />
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>BADGE</label>
            <select value={form.badge} onChange={set('badge')} style={{
              width: '100%', background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '11px 14px', color: 'var(--text)',
            }}>
              {['', 'PROMO', 'HOT', 'DEAL', 'NEW'].map(b => <option key={b} value={b}>{b || '(none)'}</option>)}
            </select>
          </div>
        </div>
        <Button variant="primary" size="lg" onClick={handleAdd} disabled={saving}>
          {saving ? <Spinner size={16} color="#fff" /> : '➕ Add Product'}
        </Button>
      </div>
    </div>
  )
}

// ── Points tab ────────────────────────────────────────────────
function PointsTab() {
  const [email,   setEmail]   = useState('')
  const [points,  setPoints]  = useState('')
  const [type,    setType]    = useState('earn')
  const [desc,    setDesc]    = useState('')
  const [ref,     setRef]     = useState('')
  const [loading, setLoading] = useState(false)
  const [msg,     setMsg]     = useState('')
  const [error,   setError]   = useState('')

  async function awardPoints() {
    if (!email || !points) { setError('Email and points are required.'); return }
    setLoading(true); setError('')

    // Look up user by email via profiles join
    const { data: users, error: userErr } = await supabase
      .from('profiles')
      .select('id, full_name')
      .ilike('id', '%')  // we'll query auth via email differently:

    // Use the RPC to look up user by email from auth
    // Instead, query profiles joined — simpler: look up by auth.users email
    // We use the admin function we created in SQL
    const pts = type === 'redeem' ? -Math.abs(Number(points)) : Math.abs(Number(points))

    // First get user id from email
    const { data: profileData } = await supabase
      .rpc('get_profile_by_email', { p_email: email })
      .single()

    if (!profileData) {
      // Fallback: try finding via loyalty table approach
      setError('User not found. Make sure the email matches a registered account.')
      setLoading(false)
      return
    }

    const { error: rpcErr } = await supabase.rpc('add_points', {
      p_user_id:    profileData.id,
      p_points:     pts,
      p_type:       type,
      p_description: desc || null,
      p_order_ref:  ref || null,
    })

    setLoading(false)
    if (rpcErr) { setError(rpcErr.message); return }
    setMsg(`${pts > 0 ? '+' : ''}${pts} points ${type === 'earn' ? 'awarded to' : 'redeemed for'} ${profileData.full_name || email}`)
    setEmail(''); setPoints(''); setDesc(''); setRef('')
    setTimeout(() => setMsg(''), 4000)
  }

  return (
    <div style={{ maxWidth: 500 }}>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 20, lineHeight: 1.6 }}>
        Manually award or adjust loyalty points for a customer after a WhatsApp order is confirmed and delivered.
      </p>

      <Alert type="error"   message={error} />
      <Alert type="success" message={msg}   />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
        <Input
          label="Customer Email"
          type="email"
          placeholder="customer@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
          <Input
            label="Points"
            type="number"
            placeholder="500"
            value={points}
            onChange={e => setPoints(e.target.value)}
          />
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0.5, display: 'block', marginBottom: 6 }}>TYPE</label>
            <select value={type} onChange={e => setType(e.target.value)} style={{
              width: '100%', background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '11px 14px', color: 'var(--text)',
            }}>
              <option value="earn">Earn</option>
              <option value="redeem">Redeem</option>
              <option value="bonus">Bonus</option>
              <option value="adjustment">Adjustment</option>
            </select>
          </div>
        </div>

        <Input
          label="Description (shown in customer history)"
          placeholder="Order confirmed: Dell 7480"
          value={desc}
          onChange={e => setDesc(e.target.value)}
        />

        <Input
          label="Order Reference (optional)"
          placeholder="WA-20240815-001"
          value={ref}
          onChange={e => setRef(e.target.value)}
        />

        <div style={{
          background: 'var(--card)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '12px 14px', fontSize: 12, color: 'var(--muted)',
        }}>
          💡 For a <strong style={{ color: 'var(--text)' }}>$50 order</strong>, award{' '}
          <strong style={{ color: 'var(--green)' }}>500 points</strong> (10 pts per $1).
          Customer can then redeem 100 pts = $1 off a future order.
        </div>

        <Button variant="primary" size="lg" onClick={awardPoints} disabled={loading}>
          {loading ? <Spinner size={16} color="#fff" /> : '🎁 Award Points'}
        </Button>
      </div>
    </div>
  )
}
