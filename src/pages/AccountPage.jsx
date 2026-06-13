// src/pages/AccountPage.jsx
import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'
import { Input, Button, Alert, Card } from '../components/layout/UI'
import { POINTS } from '../lib/constants'

export default function AccountPage() {
  const { user, profile, loyalty, loading } = useAuth()
  const [name,    setName]    = useState(profile?.full_name || '')
  const [phone,   setPhone]   = useState(profile?.phone || '')
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')
  const [error,   setError]   = useState('')

  if (loading) return null
  if (!user)   return <Navigate to="/login" replace />

  const tier = POINTS.TIERS.find(t => t.name === loyalty?.tier) || POINTS.TIERS[0]

  async function saveProfile() {
    setSaving(true); setError(''); setMsg('')
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: name, phone, updated_at: new Date().toISOString() })
      .eq('id', user.id)
    setSaving(false)
    if (error) { setError(error.message); return }
    setMsg('Profile updated successfully.')
    setTimeout(() => setMsg(''), 3000)
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <div style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: 1, fontFamily: 'var(--font-display)' }}>MY ACCOUNT</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, marginTop: 4 }}>
          {profile?.full_name || 'Your Account'}
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>{user.email}</p>
      </div>

      {/* Loyalty snapshot */}
      <div style={{
        background: `linear-gradient(135deg, var(--card) 0%, #0F2540 100%)`,
        border: `1px solid ${tier.color}44`,
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: 16,
      }}>
        <div>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 4 }}>LOYALTY BALANCE</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, color: tier.color, lineHeight: 1 }}>
            {(loyalty?.points ?? 0).toLocaleString()} <span style={{ fontSize: 18 }}>pts</span>
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 4 }}>
            {tier.icon} {tier.name} member
          </div>
        </div>
        <Link
          to="/loyalty"
          style={{
            background: 'var(--blue)', color: '#fff', borderRadius: 8,
            padding: '10px 20px', fontFamily: 'var(--font-display)',
            fontWeight: 700, fontSize: 14,
          }}
        >
          View Rewards →
        </Link>
      </div>

      {/* Profile form */}
      <Card>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 20 }}>
          Profile Details
        </div>

        <Alert type="error"   message={error} />
        <Alert type="success" message={msg}   />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: msg || error ? 16 : 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Input
              label="Full Name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your full name"
            />
            <Input
              label="WhatsApp Number"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+263 77 123 4567"
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0.5 }}>
              EMAIL ADDRESS
            </label>
            <div style={{
              marginTop: 6, padding: '11px 14px',
              background: 'var(--navy)', border: '1px solid var(--border)',
              borderRadius: 8, color: 'var(--muted)', fontSize: 14,
            }}>
              {user.email}
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
              Email cannot be changed here. Contact support if needed.
            </div>
          </div>

          <Button variant="primary" onClick={saveProfile} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </Card>

      {/* Account info */}
      <Card>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
          Account Info
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            ['Member since', new Date(user.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })],
            ['Account type', profile?.role === 'admin' ? '⚙️ Administrator' : '👤 Customer'],
            ['Auth method',  user.app_metadata?.provider === 'google' ? '🔵 Google' : '📧 Email / Password'],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</span>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{value}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
