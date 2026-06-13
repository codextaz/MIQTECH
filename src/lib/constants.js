// src/lib/constants.js

export const BRAND = {
  name:    'MiQ TECH',
  tagline: 'Innovate with us',
  phone1:  '263773381033',
  phone2:  '263713281910',
  address: 'Mership House, 2nd Floor, Shop 7, Between 8th & 9th Ave, JMN Street (Next to DHL), Bulawayo',
  hours:   'Mon–Fri 8AM–5:30PM  |  Sat 8AM–3:30PM  |  Sun: Closed',
}

export const POINTS = {
  PER_DOLLAR:    10,    // earn 10 points per $1 spent
  REDEEM_RATE:   100,   // 100 points = $1 discount
  TIERS: [
    { name: 'Bronze',  min: 0,     color: '#CD7F32', icon: '🥉' },
    { name: 'Silver',  min: 1000,  color: '#A8A9AD', icon: '🥈' },
    { name: 'Gold',    min: 5000,  color: '#FFD700', icon: '🥇' },
    { name: 'Diamond', min: 10000, color: '#B9F2FF', icon: '💎' },
  ],
}

// Alternate between the two numbers for load balancing
let _lastNumber = 0
export function getWhatsAppNumber() {
  _lastNumber = _lastNumber === 0 ? 1 : 0
  return _lastNumber === 0 ? BRAND.phone1 : BRAND.phone2
}

export function buildCartWhatsAppUrl(cart, customerNote = '') {
  const lines = cart
    .map(i => `  • ${i.qty}x ${i.name} @ $${Number(i.price).toFixed(2)}`)
    .join('\n')
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const msg = [
    `💎 MiQ TECH – New Order Request`,
    ``,
    lines,
    ``,
    `💰 Est. Total: $${total.toFixed(2)}`,
    customerNote ? `📝 Notes: ${customerNote}` : `📝 Notes: —`,
    `📍 Pickup/Delivery: [Please specify]`,
    ``,
    `_Sent via MiQ TECH Web Portal_`,
  ].join('\n')
  return `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(msg)}`
}

export function buildAmazonWhatsAppUrl(form) {
  const msg = [
    `🛒 MiQ TECH – Amazon Import Request`,
    ``,
    `👤 Name: ${form.name}`,
    `📱 WhatsApp: ${form.phone}`,
    `🔗 Product: ${form.url}`,
    `📝 Notes: ${form.notes || 'None'}`,
    ``,
    `_Please calculate total incl. shipping & import costs._`,
  ].join('\n')
  return `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(msg)}`
}

export const CATEGORIES = ['Laptops', 'Clearance', 'Desktops', 'TVs', 'Accessories']
