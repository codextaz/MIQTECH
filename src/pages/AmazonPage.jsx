// src/pages/AmazonPage.jsx
import { useState } from 'react'
import { buildAmazonWhatsAppUrl } from '../lib/constants'
import { Input, Button, Alert } from '../components/layout/UI'

export default function AmazonPage() {
  const [form, setForm]   = useState({ name: '', phone: '', url: '', notes: '' })
  const [sent, setSent]   = useState(false)
  const [error, setError] = useState('')

  function update(field) {
    return e => setForm(f => ({ ...f, [field]: e.target.value }))
  }

  function submit() {
    if (!form.name.trim() || !form.phone.trim() || !form.url.trim()) {
      setError('Please fill in name, phone, and the Amazon link.')
      return
    }
    setError('')
    window.open(buildAmazonWhatsAppUrl(form), '_blank')
    setSent(true)
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <div style={{ maxWidth: 620, margin: '0 auto', padding: '48px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span style={{ fontSize: 32 }}>🛒</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--blue)', letterSpacing: 2 }}>
            AMAZON IMPORT CONCIERGE
          </span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
          Want something from Amazon?
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
          Paste any link from <strong style={{ color: 'var(--text)' }}>amazon.com</strong> or{' '}
          <strong style={{ color: 'var(--text)' }}>amazon.ae</strong> below. We handle international payment,
          import duties, and deliver straight to your door anywhere in Zimbabwe.
        </p>
      </div>

      {/* How it works */}
      <div style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: 20, marginBottom: 28,
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 14 }}>
          How it works
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            ['1', 'Paste the Amazon product link below'],
            ['2', 'We calculate shipping, import duties & total cost'],
            ['3', 'You confirm and pay — we handle the rest'],
            ['4', 'Delivered to Bulawayo or nationwide via courier'],
          ].map(([num, text]) => (
            <div key={num} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{
                width: 24, height: 24, borderRadius: '50%',
                background: 'var(--blue)', color: '#fff',
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>{num}</span>
              <span style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: 24,
        display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        <Alert type="error"   message={error} />
        {sent && <Alert type="success" message="Request sent! Our team will reach out with a quote shortly." />}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Input label="Your Name" placeholder="Taziso Moyo" value={form.name} onChange={update('name')} />
          <Input label="WhatsApp Number" placeholder="+263 77 123 4567" value={form.phone} onChange={update('phone')} />
        </div>

        <Input
          label="Amazon Product URL"
          placeholder="https://www.amazon.ae/dp/..."
          value={form.url}
          onChange={update('url')}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: 0.5 }}>
            NOTES (size, colour, quantity, variant...)
          </label>
          <textarea
            placeholder="e.g. Black, 256GB storage, quantity: 2"
            value={form.notes}
            onChange={update('notes')}
            rows={3}
            style={{
              background: 'var(--navy)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '11px 14px',
              color: 'var(--text)', resize: 'vertical',
            }}
          />
        </div>

        <Button variant="green" fullWidth size="lg" onClick={submit}>
          <span style={{ fontSize: 18 }}>💬</span>
          {sent ? 'Request Sent ✓' : 'Request a Quote via WhatsApp'}
        </Button>

        <p style={{ color: 'var(--muted)', fontSize: 11, textAlign: 'center', lineHeight: 1.6 }}>
          Tapping above opens WhatsApp with your request pre-filled. No payment until you've confirmed the total.
        </p>
      </div>
    </div>
  )
}
