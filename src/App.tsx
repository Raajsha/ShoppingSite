import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { products, type Product, type ProductCategory } from './data/products'
import './App.css'

type View = 'catalogue' | 'bag' | 'coupons' | 'checkout' | 'success'
type SortOption = 'featured' | 'price-low' | 'price-high' | 'discount'
type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'
type BagItem = { productId: string; variant: string; quantity: number }
type Address = { name: string; line: string; city: string; pin: string }
type Toast = { message: string; tone?: 'error' | 'success' }
type Coupon = {
  code: string
  title: string
  description: string
  minimum: number
  type: 'flat' | 'percent'
  value: number
  maxDiscount?: number
  expiry: string
}
type Order = {
  id: string
  amount: number
  method: string
  placedAt: string
  delivery: string
  items: BagItem[]
}

type Totals = {
  mrp: number
  itemSubtotal: number
  catalogueDiscount: number
  couponDiscount: number
  delivery: number
  payable: number
}

const coupons: Coupon[] = [
  { code: 'SPACE200', title: 'A small step for your bill', description: 'Flat savings for any orbit worth entering.', minimum: 12000, type: 'flat', value: 200, expiry: '31 Dec 2026' },
  { code: 'ORBIT15', title: 'Take 15% off', description: 'A generous discount with a sensible ceiling.', minimum: 18000, type: 'percent', value: 15, maxDiscount: 500, expiry: '31 Dec 2026' },
  { code: 'FIRSTCONTACT', title: 'First contact discount', description: 'For first-time planetary landlords only.', minimum: 10000, type: 'percent', value: 10, maxDiscount: 750, expiry: '15 Jan 2027' },
  { code: 'GALACTIC10', title: 'A little less gravity', description: 'Ten percent off. No telescope required.', minimum: 24000, type: 'percent', value: 10, maxDiscount: 1000, expiry: '30 Nov 2026' },
  { code: 'INTERSTELLAR', title: 'For an interstellar budget', description: 'A rare, high-value offer for a truly enormous basket.', minimum: 65000000, type: 'flat', value: 100000, expiry: '31 Oct 2026' },
]

const defaultAddress: Address = { name: 'Aarav Mehta', line: '14, Nebula Residency, Indiranagar', city: 'Bengaluru, Karnataka', pin: '560038' }

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

function formatPrice(value: number): string {
  return value === 0 ? 'Unavailable' : `₹${value.toLocaleString('en-IN')}`
}

function discountPercentage(product: Product): number {
  if (!product.mrp) return 0
  return Math.round((1 - product.price / product.mrp) * 100)
}

function getCouponDiscount(coupon: Coupon | null, subtotal: number): number {
  if (!coupon || subtotal < coupon.minimum) return 0
  const discount = coupon.type === 'flat' ? coupon.value : subtotal * (coupon.value / 100)
  return Math.min(Math.round(discount), coupon.maxDiscount ?? discount)
}

function getProduct(id: string): Product {
  return products.find((product) => product.id === id) ?? products[0]
}

function PlanetImage({ product, className = '' }: { product: Product; className?: string }) {
  const [failed, setFailed] = useState(false)
  const style = { '--planet-accent': product.accent } as CSSProperties

  return (
    <div className={`planet-visual ${className} ${failed ? 'planet-visual--fallback' : ''}`} style={style}>
      {!failed && <img src={product.image} alt={`${product.name} celestial reference`} onError={() => setFailed(true)} />}
      <div className={`fallback-orb fallback-orb--${product.fallback}`} aria-hidden="true" />
      <span className="visual-stamp">REF / {product.name.toUpperCase()}</span>
    </div>
  )
}

function Header({ view, itemCount, onNavigate }: { view: View; itemCount: number; onNavigate: (next: View) => void }) {
  return (
    <header className="site-header">
      <button className="wordmark" onClick={() => onNavigate('catalogue')} aria-label="Go to Elsewhere catalogue">
        <span>ELSEWHERE</span><b>®</b>
      </button>
      <div className="header-center"><span className="live-dot" /> DIRECT FROM THE SOLAR SYSTEM / 04:17 IST</div>
      <nav className="header-actions" aria-label="Primary navigation">
        <button className={view === 'catalogue' ? 'is-active' : ''} onClick={() => onNavigate('catalogue')}>Explore</button>
        <button className={view === 'coupons' ? 'is-active' : ''} onClick={() => onNavigate('coupons')}>Offers</button>
        <button className={`bag-link ${view === 'bag' ? 'is-active' : ''}`} onClick={() => onNavigate('bag')}>
          Bag <span>{String(itemCount).padStart(2, '0')}</span>
        </button>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <span>ELSEWHERE® / A CELESTIAL EXCHANGE</span>
      <div>
        <span>Actual science. Fictional ownership.</span>
        <span>Made with <span role="img" aria-label="love">&#10084;&#65039;</span> by Raaj Shah</span>
      </div>
      <span>© 2026, probably</span>
    </footer>
  )
}

function ProductCard({ product, index, wishlist, onToggleWishlist, onAdd, onOpen }: {
  product: Product
  index: number
  wishlist: boolean
  onToggleWishlist: () => void
  onAdd: (variant: string) => void
  onOpen: () => void
}) {
  const [variant, setVariant] = useState(product.variants[0])
  const discount = discountPercentage(product)

  return (
    <article className={`product-card product-card--${(index % 4) + 1}`}>
      <div className="card-visual-wrap">
        <button className="visual-button" onClick={onOpen} aria-label={`View ${product.name}`}>
          <PlanetImage product={product} className="card-visual" />
        </button>
        <button className={`wishlist-button ${wishlist ? 'is-liked' : ''}`} onClick={onToggleWishlist} aria-label={wishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}>
          {wishlist ? '♥' : '♡'}
        </button>
        {discount > 0 && <span className="discount-sticker">-{discount}%</span>}
      </div>
      <div className="product-card-copy">
        <div className="eyebrow-row"><span>{product.category}</span><span>{product.brand}</span></div>
        <button className="product-name" onClick={onOpen}>{product.name}</button>
        <p>{product.shortDescription}</p>
        <div className="card-buy-row">
          <div>
            <strong>{formatPrice(product.price)}</strong>
            {product.mrp > 0 && <del>{formatPrice(product.mrp)}</del>}
          </div>
          <button className="mini-add" onClick={() => onAdd(variant)} disabled={product.price === 0}>ADD <span>+</span></button>
        </div>
        <label className="variant-select-label">{product.variantLabel}
          <select value={variant} onChange={(event) => setVariant(event.target.value)} aria-label={`${product.name} ${product.variantLabel}`}>
            {product.variants.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
      </div>
    </article>
  )
}

function Catalogue({ search, setSearch, category, setCategory, sort, setSort, wishlist, onToggleWishlist, onAdd, onOpen, loading }: {
  search: string
  setSearch: (value: string) => void
  category: ProductCategory | 'All'
  setCategory: (value: ProductCategory | 'All') => void
  sort: SortOption
  setSort: (value: SortOption) => void
  wishlist: string[]
  onToggleWishlist: (id: string) => void
  onAdd: (product: Product, variant: string) => void
  onOpen: (product: Product) => void
  loading: boolean
}) {
  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category
      const query = search.trim().toLowerCase()
      return matchesCategory && (!query || `${product.name} ${product.shortDescription} ${product.category}`.toLowerCase().includes(query))
    })
    return [...filtered].sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price
      if (sort === 'price-high') return b.price - a.price
      if (sort === 'discount') return discountPercentage(b) - discountPercentage(a)
      return products.indexOf(a) - products.indexOf(b)
    })
  }, [category, search, sort])

  return (
    <main className="catalogue-page page-shell">
      <section className="catalogue-hero">
        <div className="hero-kicker"><span>01 / THE CATALOGUE</span><span>OWN SOMETHING OUT THERE</span></div>
        <div className="hero-copy">
          <p className="hero-side-note">For people with too much money<br />and questionable ambitions.</p>
          <h1>PERSONAL<br /><em>SPACE</em><br />FOR SALE<span>.</span></h1>
          <p className="hero-intro">Earth is getting crowded. Upgrade to a celestial body with better views, fewer neighbours and absolutely no return policy.</p>
        </div>
        <div className="hero-orbit" aria-hidden="true"><span className="orbit-ring" /><span className="orbit-ring orbit-ring--two" /><span className="orbit-dot" /><b>EST. 2026</b></div>
        <div className="hero-meta"><span>12 BODIES IN STOCK</span><span>0 REFUNDS POSSIBLE</span><span>DELIVERY: EVENTUALLY</span></div>
      </section>

      <section className="catalogue-section" aria-labelledby="catalogue-heading">
        <div className="section-intro">
          <div><span className="section-number">01</span><h2 id="catalogue-heading">The inventory</h2></div>
          <p>Actual astronomical data, fictional ownership rights.<br />Browse responsibly.</p>
        </div>
        <div className="catalogue-controls">
          <label className="search-field"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a planet, moon, or escape plan" aria-label="Search catalogue" /></label>
          <div className="category-filters" role="group" aria-label="Filter by category">
            {(['All', 'Planet', 'Moon', 'Dwarf Planet'] as const).map((item) => <button key={item} className={category === item ? 'is-active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <label className="sort-field"><span>Sort</span><select value={sort} onChange={(event) => setSort(event.target.value as SortOption)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="discount">Biggest discount</option></select></label>
        </div>
        {loading ? <div className="skeleton-grid" aria-label="Loading catalogue"><span /><span /><span /><span /></div> : visibleProducts.length > 0 ? <div className="product-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} wishlist={wishlist.includes(product.id)} onToggleWishlist={() => onToggleWishlist(product.id)} onAdd={(variant) => onAdd(product, variant)} onOpen={() => onOpen(product)} />)}</div> : <div className="empty-results"><span className="empty-orbit">∅</span><h3>No such world found.</h3><p>Try a different search. The universe is large, but the catalogue is not.</p><button className="outline-button" onClick={() => { setSearch(''); setCategory('All') }}>Reset filters</button></div>}
      </section>
    </main>
  )
}

function PriceSummary({ totals, appliedCoupon, onCoupons, onRemoveCoupon, compact = false }: { totals: Totals; appliedCoupon: Coupon | null; onCoupons?: () => void; onRemoveCoupon?: () => void; compact?: boolean }) {
  return (
    <div className={`price-summary ${compact ? 'price-summary--compact' : ''}`}>
      <div className="summary-heading"><span>THE DAMAGE</span><span>IN ₹, OBVIOUSLY</span></div>
      <div className="summary-line"><span>Total MRP</span><strong>{formatPrice(totals.mrp)}</strong></div>
      <div className="summary-line summary-saving"><span>Catalogue savings</span><strong>− {formatPrice(totals.catalogueDiscount)}</strong></div>
      {appliedCoupon ? <div className="applied-coupon"><span><b>{appliedCoupon.code}</b> applied</span><button onClick={onRemoveCoupon}>Remove</button></div> : onCoupons && <button className="coupon-link" onClick={onCoupons}>Have a coupon? Find your best orbit <span>↗</span></button>}
      {totals.couponDiscount > 0 && <div className="summary-line summary-saving"><span>Coupon savings</span><strong>− {formatPrice(totals.couponDiscount)}</strong></div>}
      <div className="summary-line"><span>Delivery</span><strong>{totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}</strong></div>
      <div className="summary-total"><span>Payable amount</span><strong>{formatPrice(totals.payable)}</strong></div>
      <p className="saving-note">You’re saving {formatPrice(totals.catalogueDiscount + totals.couponDiscount)} on this orbit.</p>
    </div>
  )
}

function BagPage({ bag, totals, appliedCoupon, onNavigate, onUpdate, onRemove, onRemoveCoupon, onCoupons }: {
  bag: BagItem[]
  totals: Totals
  appliedCoupon: Coupon | null
  onNavigate: (view: View) => void
  onUpdate: (id: string, delta: number) => void
  onRemove: (id: string) => void
  onRemoveCoupon: () => void
  onCoupons: () => void
}) {
  return (
    <main className="inner-page page-shell">
      <div className="inner-heading"><span className="section-number">02</span><div><p className="eyebrow">YOUR PRIVATE ORBIT</p><h1>Shopping bag<span>.</span></h1><p>{bag.length ? `${bag.length} celestial body${bag.length === 1 ? '' : 'ies'} selected.` : 'Currently experiencing maximum emptiness.'}</p></div></div>
      {bag.length === 0 ? <div className="empty-bag"><div className="empty-planet"><span /></div><div><p className="eyebrow">NOTHING TO REPORT</p><h2>Your bag is emptier<br />than interstellar space.</h2><p>It is beautiful, vast and not particularly useful. Add a planet to fix that.</p><button className="primary-button" onClick={() => onNavigate('catalogue')}>Return to catalogue <span>↗</span></button></div></div> : <div className="bag-layout"><div className="bag-items"><div className="free-delivery-bar"><span className="delivery-icon">✦</span>{totals.itemSubtotal >= 999 ? <span>Free delivery unlocked. The stars have aligned.</span> : <span>Add <b>{formatPrice(999 - totals.itemSubtotal)}</b> more for free delivery.</span>}<div className="delivery-track"><span style={{ width: `${Math.min(100, (totals.itemSubtotal / 999) * 100)}%` }} /></div></div>{bag.map((item) => { const product = getProduct(item.productId); return <article className="bag-item" key={`${item.productId}-${item.variant}`}><PlanetImage product={product} className="bag-image" /><div className="bag-item-main"><div className="eyebrow-row"><span>{product.category}</span><button className="remove-button" onClick={() => onRemove(item.productId)}>Remove</button></div><h2>{product.name}</h2><label className="bag-variant">{product.variantLabel}<select value={item.variant} onChange={(event) => onUpdateVariant(onUpdate, item.productId, event.target.value)} aria-label={`Change ${product.name} ${product.variantLabel}`}>{product.variants.map((option) => <option key={option}>{option}</option>)}</select></label><div className="bag-item-bottom"><div className="quantity-control"><button onClick={() => onUpdate(item.productId, -1)} aria-label={`Decrease ${product.name} quantity`}>−</button><span>{item.quantity}</span><button onClick={() => onUpdate(item.productId, 1)} aria-label={`Increase ${product.name} quantity`}>+</button></div><div><strong>{formatPrice(product.price * item.quantity)}</strong><del>{formatPrice(product.mrp * item.quantity)}</del></div></div></div></article> })}<button className="continue-link" onClick={() => onNavigate('catalogue')}>← Continue shopping</button></div><aside className="bag-aside"><PriceSummary totals={totals} appliedCoupon={appliedCoupon} onCoupons={onCoupons} onRemoveCoupon={onRemoveCoupon} /><button className="primary-button full-width" onClick={() => onNavigate('checkout')}>Proceed to checkout <span>↗</span></button><p className="trust-note">↳ Mock checkout. No real payment is taken.</p></aside></div>}
    </main>
  )
}

function onUpdateVariant(onUpdate: (id: string, delta: number, variant?: string) => void, id: string, variant: string) {
  onUpdate(id, 0, variant)
}

function CouponCard({ coupon, available, onApply }: { coupon: Coupon; available: boolean; onApply: () => void }) {
  const [open, setOpen] = useState(false)
  return <article className={`coupon-card ${available ? '' : 'coupon-card--disabled'}`}><div className="coupon-ticket"><span>{coupon.type === 'flat' ? `₹${coupon.value.toLocaleString('en-IN')}` : `${coupon.value}%`}</span><small>OFF</small></div><div className="coupon-content"><div className="coupon-topline"><span className="coupon-code">{coupon.code}</span>{coupon.code === 'ORBIT15' && <span className="best-badge">BEST OFFER</span>}</div><h3>{coupon.title}</h3><p>{coupon.description}</p><div className="coupon-meta"><span>Min. order {formatPrice(coupon.minimum)}</span><span>Expires {coupon.expiry}</span></div>{!available && <p className="coupon-unavailable">Add more to your bag to unlock</p>}{open && <div className="coupon-terms">One coupon per order. Discount applies to product subtotal only. This is a fictional promotion for a fictional planet.</div>}</div><div className="coupon-actions"><button className="text-button" onClick={() => setOpen(!open)}>{open ? 'Hide terms' : 'Terms'}</button>{available ? <button className="outline-button small" onClick={onApply}>Apply</button> : <button className="outline-button small" disabled>Locked</button>}</div></article>
}

function CouponsPage({ subtotal, appliedCoupon, onApply, onBack }: { subtotal: number; appliedCoupon: Coupon | null; onApply: (code: string) => void; onBack: () => void }) {
  const [manualCode, setManualCode] = useState('')
  const [error, setError] = useState('')
  const available = coupons.filter((coupon) => subtotal >= coupon.minimum)
  const unavailable = coupons.filter((coupon) => subtotal < coupon.minimum)
  const applyManual = (event: FormEvent) => { event.preventDefault(); const code = manualCode.trim().toUpperCase(); const match = coupons.find((coupon) => coupon.code === code); if (!match) { setError('Houston, we have a problem. That coupon does not exist.'); return } if (subtotal < match.minimum) { setError(`Add ${formatPrice(match.minimum - subtotal)} more to unlock ${match.code}.`); return } setError(''); onApply(match.code) }
  return <main className="inner-page page-shell coupon-page"><div className="inner-heading"><span className="section-number">03</span><div><p className="eyebrow">DISCOUNTS FROM ANOTHER DIMENSION</p><h1>Choose your deal<span>.</span></h1><p>One coupon per order. Choose wisely. Or don’t. We’re not your accountant.</p></div></div><div className="manual-coupon"><div><span className="eyebrow">GOT A CODE?</span><h2>Enter it. Feel powerful.</h2></div><form onSubmit={applyManual}><label><span className="sr-only">Coupon code</span><input value={manualCode} onChange={(event) => setManualCode(event.target.value)} placeholder="e.g. ORBIT15" /></label><button className="primary-button" type="submit">Apply code <span>↗</span></button></form>{error && <p className="form-error">{error}</p>}{appliedCoupon && <p className="form-success">{appliedCoupon.code} is currently applied to your orbit.</p>}</div><div className="coupon-list-heading"><h2>Available transmissions <span>{available.length}</span></h2><button className="continue-link" onClick={onBack}>← Back to bag</button></div><div className="coupon-list">{available.map((coupon) => <CouponCard key={coupon.code} coupon={coupon} available onApply={() => onApply(coupon.code)} />)}</div><div className="coupon-list-heading unavailable-heading"><h2>Out of range <span>{unavailable.length}</span></h2><p>Not enough cosmic spending power. Yet.</p></div><div className="coupon-list">{unavailable.map((coupon) => <CouponCard key={coupon.code} coupon={coupon} available={false} onApply={() => undefined} />)}</div></main>
}

function CheckoutPage({ totals, bag, address, setAddress, onNavigate, onSuccess }: { totals: Totals; bag: BagItem[]; address: Address; setAddress: (address: Address) => void; onNavigate: (view: View) => void; onSuccess: (order: Order) => void }) {
  const [payment, setPayment] = useState<PaymentMethod>(() => readStorage<PaymentMethod>('elsewhere-payment-method', 'upi'))
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [showFailure, setShowFailure] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [upiId, setUpiId] = useState('')
  const [upiApp, setUpiApp] = useState('Google Pay')
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })
  const [bank, setBank] = useState('HDFC Bank')
  const [slot, setSlot] = useState('28 Dec · 9 AM – 1 PM')
  const [addressDraft, setAddressDraft] = useState(address)
  const [error, setError] = useState('')
  const cardDigits = card.number.replace(/\s/g, '')
  const validUpi = upiApp !== 'UPI ID' || /^[\w.-]+@[\w.-]+$/.test(upiId)
  const validCard = /^\d{16}$/.test(cardDigits) && /^\d{2}\/\d{2}$/.test(card.expiry) && /^\d{3,4}$/.test(card.cvv) && card.name.trim().length > 2
  const validPayment = payment === 'upi' ? validUpi : payment === 'card' ? validCard : payment === 'netbanking' ? Boolean(bank) : totals.payable < 5000

  useEffect(() => { window.localStorage.setItem('elsewhere-payment-method', payment) }, [payment])

  const selectPayment = (method: PaymentMethod) => { setPayment(method); setError(''); setShowFailure(false) }
  const saveAddress = (event: FormEvent) => { event.preventDefault(); if (!addressDraft.name || !addressDraft.line || !addressDraft.city || !/^\d{6}$/.test(addressDraft.pin)) { setError('Please check the delivery details. We need a valid six-digit PIN.'); return } setAddress(addressDraft); setShowAddressForm(false); setError('') }
  const submitPayment = (event: FormEvent) => {
    event.preventDefault()
    if (!validPayment) { setError(payment === 'cod' ? 'Cash on delivery is available for orders under ₹5,000.' : 'Please complete the selected payment method to continue.'); return }
    if (payment === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') { setShowFailure(true); setError('Payment did not go through. Try another UPI ID or method.'); return }
    if (processing) return
    setProcessing(true); setError('')
    window.setTimeout(() => {
      const now = new Date()
      onSuccess({ id: `ELW-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`, amount: totals.payable, method: payment === 'upi' ? (upiApp === 'UPI ID' ? `UPI · ${upiId}` : upiApp) : payment === 'card' ? 'Card · •••• 4242' : payment === 'netbanking' ? `Net banking · ${bank}` : 'Cash on delivery', placedAt: now.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }), delivery: slot.split(' · ')[0], items: bag })
      setProcessing(false)
    }, 1000)
  }

  return <main className="inner-page checkout-page page-shell"><div className="checkout-heading"><div className="inner-heading"><span className="section-number">04</span><div><p className="eyebrow">THE SERIOUS PART</p><h1>Checkout<span>.</span></h1><p>Calm, secure, and entirely imaginary.</p></div></div><button className="back-button" onClick={() => onNavigate('bag')}>← Back to bag</button></div><div className="checkout-layout"><div className="checkout-form"><section className="checkout-block"><div className="block-heading"><div><span className="block-index">01</span><h2>Where should we send it?</h2></div><button className="text-button" onClick={() => { setAddressDraft(address); setShowAddressForm(!showAddressForm) }}>{showAddressForm ? 'Cancel' : 'Change address'}</button></div>{showAddressForm ? <form className="address-form" onSubmit={saveAddress}><div className="field-grid"><label>Full name<input value={addressDraft.name} onChange={(event) => setAddressDraft({ ...addressDraft, name: event.target.value })} /></label><label>PIN code<input inputMode="numeric" maxLength={6} value={addressDraft.pin} onChange={(event) => setAddressDraft({ ...addressDraft, pin: event.target.value.replace(/\D/g, '') })} /></label></div><label>Address<input value={addressDraft.line} onChange={(event) => setAddressDraft({ ...addressDraft, line: event.target.value })} /></label><label>City, state<input value={addressDraft.city} onChange={(event) => setAddressDraft({ ...addressDraft, city: event.target.value })} /></label><button className="outline-button" type="submit">Save this address</button></form> : <div className="address-card"><span className="address-pin">⌖</span><div><strong>{address.name}</strong><p>{address.line}<br />{address.city} — {address.pin}</p></div><span className="verified">VERIFIED</span></div>}</section><section className="checkout-block"><div className="block-heading"><div><span className="block-index">02</span><h2>Pick a delivery window</h2></div><span className="secure-label">NO RUSH / NO RETURNS</span></div><div className="slot-options">{['28 Dec · 9 AM – 1 PM', '29 Dec · 2 PM – 6 PM', '30 Dec · Whenever'].map((option) => <button key={option} className={slot === option ? 'selected' : ''} onClick={() => setSlot(option)}><span>{option.split(' · ')[0]}</span><b>{option.split(' · ')[1]}</b></button>)}</div></section><section className="checkout-block"><div className="block-heading"><div><span className="block-index">03</span><h2>How would you like to pay?</h2></div><span className="secure-label">LOCKED / MOCKED</span></div><div className="payment-tabs" role="tablist">{([['upi', 'UPI'], ['card', 'Card'], ['netbanking', 'Net banking'], ['cod', 'Cash on delivery']] as [PaymentMethod, string][]).map(([key, label]) => <button key={key} className={payment === key ? 'selected' : ''} onClick={() => selectPayment(key)} role="tab" aria-selected={payment === key}>{label}</button>)}</div><div className="payment-panel">{payment === 'upi' && <div><p className="payment-copy">Pay with your preferred app, or use a UPI ID. Nothing leaves this browser.</p><div className="app-options">{['Google Pay', 'PhonePe', 'Paytm', 'UPI ID'].map((app) => <button key={app} className={upiApp === app ? 'selected' : ''} onClick={() => setUpiApp(app)}>{app}</button>)}</div>{upiApp === 'UPI ID' && <label>UPI ID<input placeholder="you@bank" value={upiId} onChange={(event) => setUpiId(event.target.value)} aria-invalid={Boolean(upiId && !validUpi)} />{upiId && !validUpi && <small className="field-error">Use a format like name@bank.</small>}</label>}</div>}{payment === 'card' && <div className="card-fields"><label>Card number<input inputMode="numeric" placeholder="4242 4242 4242 4242" value={card.number.replace(/(\d{4})(?=\d)/g, '$1 ')} maxLength={19} onChange={(event) => setCard({ ...card, number: event.target.value.replace(/\D/g, '').slice(0, 16) })} /></label><div className="field-grid"><label>Expiry<input placeholder="MM/YY" maxLength={5} value={card.expiry} onChange={(event) => setCard({ ...card, expiry: event.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} /></label><label>CVV<input type="password" inputMode="numeric" placeholder="•••" maxLength={4} value={card.cvv} onChange={(event) => setCard({ ...card, cvv: event.target.value.replace(/\D/g, '') })} /></label></div><label>Name on card<input value={card.name} onChange={(event) => setCard({ ...card, name: event.target.value })} /></label></div>}{payment === 'netbanking' && <div><p className="payment-copy">Choose your bank. You will be redirected to a completely fictional bank portal.</p><div className="bank-options">{['HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank', 'Other bank'].map((option) => <button key={option} className={bank === option ? 'selected' : ''} onClick={() => setBank(option)}>{option}</button>)}</div></div>}{payment === 'cod' && <div className="cod-message"><span>♧</span><div><strong>Cash on delivery, really?</strong><p>Available for orders under ₹5,000. Please have exact change and a sense of humour ready.</p></div></div>}</div></section>{(error || showFailure) && <div className="checkout-error" role="alert"><span>!</span><div><strong>{showFailure ? 'Houston, we have a problem.' : 'A small orbital hiccup.'}</strong><p>{error}</p></div></div>}<button className="primary-button pay-button mobile-pay" disabled={processing} onClick={submitPayment}>{processing ? 'Securing the orbit…' : `Pay ${formatPrice(totals.payable)} securely`}<span>{processing ? '◌' : '↗'}</span></button></div><aside className="checkout-summary"><div className="summary-sticky"><div className="summary-heading"><span>ORDER SUMMARY</span><span>{bag.length} ITEM{bag.length === 1 ? '' : 'S'}</span></div>{bag.map((item) => { const product = getProduct(item.productId); return <div className="checkout-item" key={item.productId}><PlanetImage product={product} className="checkout-image" /><div><strong>{product.name}</strong><span>{item.quantity} × {item.variant}</span></div><b>{formatPrice(product.price * item.quantity)}</b></div> })}<PriceSummary totals={totals} appliedCoupon={readStorage<Coupon | null>('elsewhere-coupon', null)} compact /><button className="primary-button full-width desktop-pay" disabled={processing} onClick={submitPayment}>{processing ? 'Securing the orbit…' : `Pay ${formatPrice(totals.payable)}`}<span>{processing ? '◌' : '↗'}</span></button><p className="trust-note">↳ This is a mocked payment flow. No card details are stored.</p></div></aside></div></main>
}

function SuccessPage({ order, onContinue }: { order: Order; onContinue: () => void }) {
  return <main className="success-page page-shell"><div className="success-burst" aria-hidden="true"><span className="success-orbit success-orbit--one" /><span className="success-orbit success-orbit--two" /><div>✦</div></div><p className="eyebrow">05 / MISSION ACCOMPLISHED</p><h1>Congratulations.<br /><em>You own a little</em><br />more universe<span>.</span></h1><p className="success-lede">You've officially become a planetary landlord. Please enjoy your new celestial asset responsibly.</p><div className="order-meta"><div><span>ORDER ID</span><strong>{order.id}</strong></div><div><span>PAID</span><strong>{formatPrice(order.amount)}</strong></div><div><span>METHOD</span><strong>{order.method}</strong></div><div><span>PLACED</span><strong>{order.placedAt}</strong></div></div><div className="success-lower"><div><span className="eyebrow">YOUR DELIVERY</span><h2>Estimated arrival<br /><span>{order.delivery}</span></h2><p>Somewhere between now and the heat death of the universe. Probably closer to now.</p></div><div className="success-items"><span className="eyebrow">IN THE SHIPMENT</span>{order.items.map((item) => { const product = getProduct(item.productId); return <div key={item.productId}><PlanetImage product={product} className="success-item-image" /><span>{product.name} × {item.quantity}</span></div> })}</div></div><div className="success-actions"><button className="primary-button" onClick={onContinue}>Continue shopping <span>↗</span></button><button className="outline-button" onClick={() => window.print()}>Download receipt</button></div></main>
}

function ProductDetail({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (variant: string) => void }) {
  const [variant, setVariant] = useState(product.variants[0])
  return <div className="detail-backdrop" role="dialog" aria-modal="true" aria-label={`${product.name} details`}><div className="detail-drawer"><button className="close-detail" onClick={onClose} aria-label="Close product details">×</button><div className="detail-image"><PlanetImage product={product} /></div><div className="detail-copy"><div className="eyebrow-row"><span>{product.category}</span><span>{product.brand}</span></div><p className="detail-kicker">CELESTIAL ASSET / {product.id.toUpperCase()}</p><h2>{product.name}</h2><p className="detail-tagline">{product.tagline}</p><p className="detail-description">{product.description}</p><div className="detail-price"><strong>{formatPrice(product.price)}</strong>{product.mrp > 0 && <><del>{formatPrice(product.mrp)}</del><span>−{discountPercentage(product)}%</span></>}</div><div className="spec-grid">{product.specs.map((spec) => <div key={spec.label}><span>{spec.label}</span><strong>{spec.value}</strong></div>)}</div>{product.price > 0 ? <div className="detail-buy"><label>{product.variantLabel}<select value={variant} onChange={(event) => setVariant(event.target.value)}>{product.variants.map((option) => <option key={option}>{option}</option>)}</select></label><button className="primary-button" onClick={() => onAdd(variant)}>Add to bag <span>+</span></button></div> : <div className="unavailable-note">This body is currently unavailable due to an existing ownership dispute.</div>}</div></div></div>
}

function App() {
  const [view, setView] = useState<View>('catalogue')
  const [bag, setBag] = useState<BagItem[]>(() => readStorage<BagItem[]>('elsewhere-bag', []))
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage<string[]>('elsewhere-wishlist', []))
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => readStorage<Coupon | null>('elsewhere-coupon', null))
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const [order, setOrder] = useState<Order | null>(null)
  const [address, setAddress] = useState<Address>(() => readStorage<Address>('elsewhere-address', defaultAddress))
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ProductCategory | 'All'>('All')
  const [sort, setSort] = useState<SortOption>('featured')
  const [loading, setLoading] = useState(true)

  useEffect(() => { const timer = window.setTimeout(() => setLoading(false), 650); return () => window.clearTimeout(timer) }, [])
  useEffect(() => { window.localStorage.setItem('elsewhere-bag', JSON.stringify(bag)) }, [bag])
  useEffect(() => { window.localStorage.setItem('elsewhere-wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { window.localStorage.setItem('elsewhere-coupon', JSON.stringify(appliedCoupon)) }, [appliedCoupon])
  useEffect(() => { window.localStorage.setItem('elsewhere-address', JSON.stringify(address)) }, [address])
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 2800); return () => window.clearTimeout(timer) }, [toast])

  const totals = useMemo<Totals>(() => {
    const mrp = bag.reduce((sum, item) => sum + getProduct(item.productId).mrp * item.quantity, 0)
    const itemSubtotal = bag.reduce((sum, item) => sum + getProduct(item.productId).price * item.quantity, 0)
    const catalogueDiscount = mrp - itemSubtotal
    const couponDiscount = getCouponDiscount(appliedCoupon, itemSubtotal)
    const delivery = itemSubtotal >= 999 ? 0 : bag.length ? 49 : 0
    return { mrp, itemSubtotal, catalogueDiscount, couponDiscount, delivery, payable: Math.max(0, itemSubtotal - couponDiscount + delivery) }
  }, [appliedCoupon, bag])

  const itemCount = bag.reduce((sum, item) => sum + item.quantity, 0)
  const showToast = (message: string, tone: Toast['tone'] = 'success') => setToast({ message, tone })
  const addToBag = (product: Product, variant: string) => {
    if (product.price === 0) { showToast('Earth is unavailable. The lawyers are still talking.', 'error'); return }
    setBag((current) => { const existing = current.find((item) => item.productId === product.id && item.variant === variant); if (existing) return current.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item); return [...current, { productId: product.id, variant, quantity: 1 }] })
    setSelectedProduct(null); showToast(`${product.name} has entered your orbit.`)
  }
  const updateBagItem = (id: string, delta: number, variant?: string) => setBag((current) => current.map((item) => item.productId === id ? { ...item, quantity: Math.max(1, item.quantity + delta), ...(variant ? { variant } : {}) } : item))
  const removeBagItem = (id: string) => { const product = getProduct(id); setBag((current) => current.filter((item) => item.productId !== id)); if (appliedCoupon && getCouponDiscount(appliedCoupon, totals.itemSubtotal - product.price) === 0) setAppliedCoupon(null); showToast(`${product.name} left the bag.`) }
  const toggleWishlist = (id: string) => setWishlist((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const applyCoupon = (code: string) => { const coupon = coupons.find((item) => item.code === code); if (!coupon) { showToast('That coupon has drifted into another dimension.', 'error'); return } if (totals.itemSubtotal < coupon.minimum) { showToast(`Add ${formatPrice(coupon.minimum - totals.itemSubtotal)} more to unlock ${coupon.code}.`, 'error'); return } setAppliedCoupon(coupon); setView('bag'); showToast(`${coupon.code} applied. The universe is slightly cheaper.`) }
  const removeCoupon = () => { setAppliedCoupon(null); showToast('Coupon removed. The universe remains expensive.') }
  const navigate = (next: View) => { setSelectedProduct(null); setView(next); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const finishOrder = (nextOrder: Order) => { setOrder(nextOrder); setBag([]); setAppliedCoupon(null); setView('success'); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return <div className="app"><Header view={view} itemCount={itemCount} onNavigate={navigate} />{view === 'catalogue' && <Catalogue search={search} setSearch={setSearch} category={category} setCategory={setCategory} sort={sort} setSort={setSort} wishlist={wishlist} onToggleWishlist={toggleWishlist} onAdd={addToBag} onOpen={setSelectedProduct} loading={loading} />}{view === 'bag' && <BagPage bag={bag} totals={totals} appliedCoupon={appliedCoupon} onNavigate={navigate} onUpdate={updateBagItem} onRemove={removeBagItem} onRemoveCoupon={removeCoupon} onCoupons={() => navigate('coupons')} />}{view === 'coupons' && <CouponsPage subtotal={totals.itemSubtotal} appliedCoupon={appliedCoupon} onApply={applyCoupon} onBack={() => navigate('bag')} />}{view === 'checkout' && bag.length > 0 && <CheckoutPage totals={totals} bag={bag} address={address} setAddress={setAddress} onNavigate={navigate} onSuccess={finishOrder} />}{view === 'success' && order && <SuccessPage order={order} onContinue={() => { setOrder(null); navigate('catalogue') }} />}<Footer />{selectedProduct && <ProductDetail product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={(variant) => addToBag(selectedProduct, variant)} />}{toast && <div className={`toast toast--${toast.tone ?? 'success'}`} role="status"><span>{toast.tone === 'error' ? '!' : '✦'}</span>{toast.message}</div>}</div>
}

export default App
