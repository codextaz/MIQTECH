// src/pages/LoginPage.jsx
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Input, Button, Alert, Divider, Spinner } from '../components/layout/UI'

export default function LoginPage() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const from      = location.state?.from || '/'

  const [mode,     setMode]     = useState('login')   // 'login' | 'signup' | 'reset'
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [name,     setName]     = useState('')
  const [phone,    setPhone]    = useState('')
  const [error,    setError]    = useState('')
  const [info,     setInfo]     = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleEmailAuth(e) {
    e.preventDefault()
    setError(''); setInfo(''); setLoading(true)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) { setError(error.message); setLoading(false); return }
      navigate(from, { replace: true })

    } else if (mode === 'signup') {
      if (!name.trim()) { setError('Please enter your full name.'); setLoading(false); return }
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: name, phone } },
      })
      if (error) { setError(error.message); setLoading(false); return }
      setInfo('Account created! Check your email to confirm, then sign in.')
      setMode('login')

    } else if (mode === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) { setError(error.message); setLoading(false); return }
      setInfo('Password reset link sent — check your email.')
    }

    setLoading(false)
  }

  async function handleGoogle() {
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${from}` },
    })
    if (error) { setError(error.message); setLoading(false) }
  }

  const titles = {
    login:  { heading: 'Welcome back', sub: 'Sign in to access your account and loyalty rewards.' },
    signup: { heading: 'Create account', sub: 'Join MiQ TECH and start earning loyalty points on every order.' },
    reset:  { heading: 'Reset password', sub: "Enter your email and we'll send you a reset link." },
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--navy)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, justifyContent: 'center' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'var(--blue)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: '#fff',
          }}>MT</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22 }}>
            MiQ <span style={{ color: 'var(--green)' }}>TECH</span>
          </span>
        </Link>

        {/* Card */}
        <div style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px 28px',
          display: 'flex', flexDirection: 'column', gap: 20,
        }}>
          {/* Heading */}
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
              {titles[mode].heading}
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.6 }}>
              {titles[mode].sub}
            </p>
          </div>

          <Alert type="error"   message={error} />
          <Alert type="success" message={info}  />

          {/* Google button */}
          {mode !== 'reset' && (
            <>
              <Button variant="secondary" fullWidth onClick={handleGoogle} disabled={loading}>
                <GoogleIcon />
                Continue with Google
              </Button>
              <Divider label="or" />
            </>
          )}

          {/* Form */}
          <form onSubmit={handleEmailAuth} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'signup' && (
              <Input
                label="Full Name"
                type="text"
                placeholder="Taziso Moyo"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            {mode === 'signup' && (
              <Input
                label="WhatsApp Number (optional)"
                type="tel"
                placeholder="+263 77 123 4567"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            )}

            {mode !== 'reset' && (
              <Input
                label="Password"
                type="password"
                placeholder={mode === 'signup' ? 'At least 8 characters' : '••••••••'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            )}

            {mode === 'login' && (
              <button
                type="button"
                onClick={() => { setMode('reset'); setError(''); setInfo('') }}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, textAlign: 'right', cursor: 'pointer' }}
              >
                Forgot password?
              </button>
            )}

            <Button type="submit" variant="primary" fullWidth size="lg" disabled={loading}>
              {loading ? <Spinner size={18} color="#fff" /> : (
                mode === 'login'  ? 'Sign In' :
                mode === 'signup' ? 'Create Account' :
                'Send Reset Link'
              )}
            </Button>
          </form>

          {/* Switch mode */}
          <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <button onClick={() => { setMode('signup'); setError(''); setInfo('') }}
                  style={{ background: 'none', border: 'none', color: 'var(--blue)', fontWeight: 600, cursor: 'pointer' }}>
                  Create one
                </button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => { setMode('login'); setError(''); setInfo('') }}
                  style={{ background: 'none', border: 'none', color: 'var(--blue)', fontWeight: 600, cursor: 'pointer' }}>
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>

        {/* Loyalty promo */}
        {mode === 'signup' && (
          <div style={{
            marginTop: 16, background: 'rgba(62,200,120,0.08)',
            border: '1px solid rgba(62,200,120,0.2)',
            borderRadius: 'var(--radius-md)', padding: '12px 16px',
            display: 'flex', gap: 12, alignItems: 'center',
          }}>
            <span style={{ fontSize: 24 }}>🎁</span>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--green)' }}>
                Earn 10 points per $1 spent
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                Redeem for discounts. Climb from Bronze to Diamond tier.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}
