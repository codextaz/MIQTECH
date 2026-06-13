// src/pages/LoyaltyPage.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'
import { POINTS } from '../lib/constants'
import { Card, Spinner } from '../components/layout/UI'

export default function LoyaltyPage() {
  const { user, loyalty, profile } = useAuth()
  const [history,  setHistory]  = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    if (!user) return
    supabase
      .from('points_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => { setHistory(data || []); setLoading(false) })
  }, [user])

  if (!user) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40 }}>
        <span style={{ fontSize: 40 }}>🔒</span>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24 }}>Sign in to view your rewards</h2>
        <Link to="/login" style={{ background: 'var(--blue)', color: '#fff', padding: '11px 24px', borderRadius: 8, fontFamily: 'var(--font-display)', fontWeight: 700 }}>
          Sign In
        </Link>
      </div>
    )
  }

  const tier        = POINTS.TIERS.find(t => t.name === loyalty?.tier) || POINTS.TIERS[0]
  const nextTier    = POINTS.TIERS[POINTS.TIERS.indexOf(tier) + 1]
  const totalEarned = loyalty?.total_earned ?? 0
  const progress    = nextTier
    ? Math.min(100, ((totalEarned - tier.min) / (nextTier.min - tier.min)) * 100)
    : 100
  const pointsToNext = nextTier ? nextTier.min - totalEarned : 0
  const balance     = loyalty?.points ?? 0
  const dollarValue = (balance / POINTS.REDEEM_RATE).toFixed(2)

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Header */}
      <div>
        <div style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: 1, fontFamily: 'var(--font-display)', marginBottom: 4 }}>
          LOYALTY REWARDS
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800 }}>
          {profile?.full_name?.split(' ')[0] || 'Your'}'s Points
        </h1>
      </div>

      {/* Balance card */}
      <div style={{
        background: `linear-gradient(135deg, var(--card) 0%, #0F2540 100%)`,
        border: `1px solid ${tier.color}44`,
        borderRadius: 'var(--radius-lg)',
        padding: '28px 24px',
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        gap: 24, position: 'relative', overflow: 'hidden',
      }}>
        {/* Glow */}
        <div style={{
          position: 'absolute', top: -40, right: -40,
          width: 180, height: 180, borderRadius: '50%',
          background: `radial-gradient(circle, ${tier.color}22 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        <div>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 6 }}>AVAILABLE POINTS</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 800, color: tier.color, lineHeight: 1 }}>
            {balance.toLocaleString()}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6 }}>
            ≈ <span style={{ color: 'var(--green)', fontWeight: 600 }}>${dollarValue}</span> in discounts
          </div>
        </div>

        <div>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 6 }}>CURRENT TIER</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: tier.color }}>
            {tier.icon} {tier.name}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 6 }}>
            {totalEarned.toLocaleString()} lifetime points
          </div>
        </div>

        {/* Progress bar */}
        {nextTier && (
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: 'var(--muted)', fontSize: 12 }}>Progress to {nextTier.icon} {nextTier.name}</span>
              <span style={{ color: 'var(--muted)', fontSize: 12 }}>{pointsToNext.toLocaleString()} pts to go</span>
            </div>
            <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 4,
                background: `linear-gradient(90deg, ${tier.color}, ${nextTier.color})`,
                width: `${progress}%`,
                transition: 'width 0.8s ease',
              }} />
            </div>
          </div>
        )}
      </div>

      {/* How it works */}
      <Card>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
          How points work
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
          {[
            { icon: '🛍️', title: 'Earn', text: `${POINTS.PER_DOLLAR} pts for every $1 you spend` },
            { icon: '💸', title: 'Redeem', text: `${POINTS.REDEEM_RATE} pts = $1 off your next order` },
            { icon: '📈', title: 'Tier up', text: 'Bronze → Silver → Gold → Diamond' },
          ].map(item => (
            <div key={item.title} style={{ background: 'var(--card-hover)', borderRadius: 10, padding: '14px 16px' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{item.title}</div>
              <div style={{ color: 'var(--muted)', fontSize: 12, lineHeight: 1.5 }}>{item.text}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tiers */}
      <Card>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
          Membership tiers
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {POINTS.TIERS.map((t, i) => {
            const isCurrent = t.name === tier.name
            return (
              <div key={t.name} style={{
                background: isCurrent ? `${t.color}18` : 'var(--card-hover)',
                border: `1px solid ${isCurrent ? t.color + '55' : 'var(--border)'}`,
                borderRadius: 10, padding: '12px 16px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{t.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: t.color }}>
                      {t.name} {isCurrent && <span style={{ fontSize: 10, background: t.color, color: '#000', padding: '1px 6px', borderRadius: 3, marginLeft: 4 }}>YOU</span>}
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: 11 }}>
                      {t.min.toLocaleString()}+ lifetime points
                    </div>
                  </div>
                </div>
                <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                  {POINTS.TIERS[i + 1]
                    ? `Next: ${POINTS.TIERS[i + 1].min.toLocaleString()} pts`
                    : '👑 Top tier'}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Transaction history */}
      <Card>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
          Points history
        </div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 30 }}><Spinner /></div>
        ) : history.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: 24 }}>
            No transactions yet. Place your first order to start earning!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {history.map((tx, i) => (
              <div key={tx.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0',
                borderBottom: i < history.length - 1 ? '1px solid var(--border)' : 'none',
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>
                    {tx.description || (tx.type === 'earn' ? 'Points earned' : tx.type === 'redeem' ? 'Points redeemed' : 'Adjustment')}
                  </div>
                  {tx.order_ref && (
                    <div style={{ color: 'var(--muted)', fontSize: 11 }}>Ref: {tx.order_ref}</div>
                  )}
                  <div style={{ color: 'var(--muted)', fontSize: 11 }}>
                    {new Date(tx.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17,
                  color: tx.points > 0 ? 'var(--green)' : 'var(--red)',
                }}>
                  {tx.points > 0 ? '+' : ''}{tx.points.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
