// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom'
import { BRAND } from '../../lib/constants'

export default function Footer() {
  return (
    <footer style={{
      background: '#070F19',
      borderTop: '1px solid var(--border)',
      padding: '48px 20px 28px',
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 40,
          marginBottom: 40,
        }}>
          {/* Brand */}
          <div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800, fontSize: 22, marginBottom: 10,
            }}>
              MiQ <span style={{ color: 'var(--green)' }}>TECH</span>{' '}
              <span style={{ color: 'var(--blue)' }}>💎</span>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7, maxWidth: 240 }}>
              Bulawayo's trusted gadget supplier. Premium A++ grade laptops, accessories, and Amazon imports delivered nationwide.
            </p>
          </div>

          {/* Links */}
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 14, color: 'var(--muted)', letterSpacing: 1 }}>
              QUICK LINKS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { to: '/',        label: 'Shop' },
                { to: '/amazon',  label: 'Amazon Imports' },
                { to: '/loyalty', label: 'Loyalty Points' },
                { to: '/login',   label: 'My Account' },
              ].map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{ color: 'var(--muted)', fontSize: 13, transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 14, color: 'var(--muted)', letterSpacing: 1 }}>
              CONTACT
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { icon: '📞', text: '0773 381 033' },
                { icon: '📞', text: '0713 281 910' },
                { icon: '📍', text: 'Mership House, 2nd Floor, Shop 7, JMN Street, Bulawayo' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, color: 'var(--muted)', fontSize: 13, lineHeight: 1.5 }}>
                  <span style={{ flexShrink: 0 }}>{item.icon}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hours */}
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 14, color: 'var(--muted)', letterSpacing: 1 }}>
              OPENING HOURS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['Mon – Fri', '8:00 AM – 5:30 PM'],
                ['Saturday',  '8:00 AM – 3:30 PM'],
                ['Sunday',    'Closed (By Appointment)'],
              ].map(([day, hours]) => (
                <div key={day} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ color: 'var(--muted)', fontSize: 12 }}>{day}</span>
                  <span style={{ color: 'var(--text)', fontSize: 12, fontWeight: 500 }}>{hours}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid var(--border)',
          paddingTop: 20,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 12,
        }}>
          <span style={{ color: '#2E4060', fontSize: 12 }}>
            © {new Date().getFullYear()} Sky Mique Technologies (MiQ TECH). All rights reserved.
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <a
              href={`https://wa.me/${BRAND.phone1}`}
              target="_blank"
              rel="noreferrer"
              style={{
                background: '#25D36620', border: '1px solid #25D36640',
                color: '#25D366', borderRadius: 6, padding: '6px 12px',
                fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5,
              }}
            >
              💬 WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
