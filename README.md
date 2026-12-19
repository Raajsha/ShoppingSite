# ELSEWHERE® — Celestial real estate

A mocked shopping flow for a store that sells planets, moons and dwarf planets: **Product listing → Bag → Coupons → Checkout → Payment success.**

Built for the Quickeee Software Development Intern engineering assignment. There is no backend: products and coupons are local data, payments are fully mocked, and the bag survives a refresh. The build is **desktop-first**; mobile isn't a target for this submission.

---

## Stack

| | |
|---|---|
| Framework | React 18 + TypeScript 5 |
| Build tool | Vite 5 |
| Styling | Plain CSS (`src/App.css`, `src/index.css`), no UI library |
| State | React `useState` / `useMemo` in `App.tsx`, no external state library |
| Persistence | `localStorage` |
| Data | Local TypeScript module (`src/data/products.ts`) |
| Fonts | Space Grotesk and DM Mono (Google Fonts) |
| Images | Pexels, with a CSS-drawn planet fallback if an image fails to load |
| Linting | ESLint 9 + typescript-eslint |

## Setup

**Prerequisites:** Node.js 18 or newer and npm.

```bash
git clone https://github.com/Raajsha/ShoppingSite.git
cd ShoppingSite
npm install
npm run dev
```

Open `http://localhost:5173`. No environment variables or API keys are needed.

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

---

## The five screens

### 1. Catalogue
- 12 celestial bodies (Mercury to Neptune, Pluto, Europa, Titan, Ganymede, and Earth, which is "unavailable due to an ownership dispute")
- Each card shows image, brand line, name, price, struck-through MRP and a discount sticker
- Sort: featured, price low to high, price high to low, biggest discount
- Filter by category (Planet, Moon, Dwarf Planet), plus free-text search
- Variant picker on every card (each product has its own, such as "Ring access" for Saturn), and a detail drawer with specs
- Header bag icon with live item count
- Skeleton loading state and a "No such world found" empty state with a reset button
- Wishlist (hearts on cards, persisted)

### 2. Bag
- Each item has image, name, variant, price, MRP, quantity stepper, remove, and a variant dropdown to change it in place
- Price breakdown: total MRP, catalogue savings, coupon savings, delivery, payable amount
- Free delivery at ₹999 and above, otherwise ₹49, with a progress bar and an "Add ₹X more for free delivery" message
- Applied coupon shown with a Remove button; "Have a coupon?" link to the coupons screen
- "You're saving ₹X" line
- Empty bag state with a way back to the catalogue

### 3. Coupons
Five coupons, each with code, title, description, minimum order and expiry. Both flat and percentage types are covered.

| Code | Type | Rule | Minimum order | Expiry |
|---|---|---|---|---|
| `SPACE200` | Flat | ₹200 off | ₹12,000 | 31 Dec 2026 |
| `ORBIT15` | Percentage | 15% off, up to ₹500 (marked **Best offer**) | ₹18,000 | 31 Dec 2026 |
| `FIRSTCONTACT` | Percentage | 10% off, up to ₹750 | ₹10,000 | 15 Jan 2027 |
| `GALACTIC10` | Percentage | 10% off, up to ₹1,000 | ₹24,000 | 30 Nov 2026 |
| `INTERSTELLAR` | Flat | ₹1,00,000 off | ₹6,50,00,000 | 31 Oct 2026 |

- Split into **Available** and **Out of range** lists; locked coupons have a disabled button
- Manual code entry with validation: unknown codes and not-yet-unlocked codes show a specific error message
- One coupon at a time; applying returns to the bag with updated totals
- Expandable terms on every coupon

### 4. Checkout
- Saved delivery address, with an inline form to change it (PIN must be six digits)
- Delivery window picker (three slots)
- Payment methods:
  - **UPI:** Google Pay, PhonePe, Paytm, or a UPI ID with format validation
  - **Card:** number auto-grouped in fours, MM/YY expiry, CVV (masked), name on card
  - **Net banking:** quick picks (HDFC, SBI, ICICI, Axis, Other)
  - **Cash on delivery:** only valid when the payable amount is under ₹5,000
- The last-used payment method is remembered
- Order summary with the final amount, in a sticky side panel; the Pay button shows the exact amount
- Processing state after Pay (about one second), with repeat clicks blocked
- Mock failure path: a UPI ID of `fail@upi` produces a payment-failed message so you can try again or switch method

Nothing is sent anywhere and no card details are stored.

### 5. Success
- Animated orbit burst
- Order ID, amount paid, payment method, date and time
- Items in the shipment and the estimated delivery date (from the chosen slot)
- "Download receipt" opens the browser's print dialog
- "Continue shopping" clears the bag and coupon and returns to the catalogue

---

## How the numbers work

All figures come from one `useMemo` in `App.tsx`, and every screen reads from it, so the bag, coupons, checkout summary and success screen agree.

```
Total MRP        = Σ MRP × quantity
Item subtotal    = Σ price × quantity
Catalogue saving = Total MRP − Item subtotal
Coupon discount  = flat value, or % of subtotal capped at the coupon's maximum
                   (0 if subtotal is below the coupon's minimum)
Delivery         = ₹0 if subtotal ≥ ₹999, otherwise ₹49
Amount payable   = Item subtotal − Coupon discount + Delivery
```

All prices are formatted with `toLocaleString('en-IN')`, so amounts read like ₹1,84,00,000.

**Saved in `localStorage`:** bag (`elsewhere-bag`), wishlist, applied coupon, delivery address and last-used payment method.

## Project structure

```
ShoppingSite/
├── index.html
├── src/
│   ├── main.tsx
│   ├── App.tsx            # All five screens, shared components, state and pricing logic
│   ├── App.css            # All styling
│   ├── index.css          # Fonts and base styles
│   └── data/
│       └── products.ts    # Product types and the 12-item catalogue
├── eslint.config.js
├── vite.config.ts
└── package.json
```

---

## Design direction

The store sells planets, moons and dwarf planets to people "with too much money and questionable ambitions." The joke is deadpan: real astronomical data, fictional ownership, no return policy. A premium shopping interface is usually serious, so the humour sits in the copy while the interaction stays predictable.

- **Typography carries the look.** A huge editorial headline on the listing, Space Grotesk for text, and DM Mono in small uppercase labels that read like catalogue stamps.
- **One tone of voice everywhere.** Errors, empty states and toasts all stay in character ("Houston, we have a problem", "Your bag is emptier than interstellar space") while still saying exactly what went wrong.
- **Checkout is the calm part.** It drops most of the jokes and uses numbered blocks, a sticky summary and a clear Pay button, because that is the screen that needs to earn trust.
- **Motion is decorative only** (orbit rings, success burst) and is switched off under `prefers-reduced-motion`.

## Key decisions and trade-offs

- **One pricing source.** Computing totals once and passing them down means the screens can't drift apart.
- **No state library.** Five screens and one bag don't justify Redux or Zustand, so plain React state plus `localStorage` keeps the code easy to follow. The cost is that `App.tsx` holds a lot.
- **Single-file components.** Fast to build in five days, but it is the weakest part of the structure; splitting screens into their own files is the first thing I'd do.
- **Prices are in the crores.** Planets cost lakhs to crores of rupees, which makes the Indian number format very visible. It also means the ₹999 free-delivery and ₹5,000 COD rules are always met or exceeded in practice. The rules are implemented, but you only see the ₹49 fee or an available COD option if the data changes.
- **Coupon thresholds weren't scaled to those prices.** Four of the five minimums are tiny next to a ₹98 lakh product, so only `INTERSTELLAR` is ever locked for a typical bag.
- **Mocked everything.** Payment outcomes are decided in the browser, which is fine for a demo and not for anything real.

## Known gaps

Things in the brief that are not done yet, so nobody has to hunt for them:

- Card brand detection (Visa, Mastercard, RuPay) and a Luhn check
- Full net-banking bank list (only quick picks)
- Pay button is not disabled for invalid input; it shows an error on click instead
- Coupon expiry dates are displayed but not enforced
- Locked coupons show a generic message instead of "Add ₹X more to unlock" (the exact amount is shown only on manual entry)
- Undo after remove, move to wishlist, and copy coupon code
- The success screen is not restored after a refresh, and the card method is always shown as "•••• 4242"
- No automated tests

## With more time

1. Split `App.tsx` into per-screen components and a small `pricing.ts` module, then unit-test the pricing and coupon rules
2. Finish the checkout must-haves above (brand detection, validation-gated Pay button, full bank list)
3. Enforce coupon expiry and re-validate the applied coupon on every quantity change
4. Add undo for removals and a responsive mobile layout

## Accessibility

- Labelled search, sort and variant controls, `aria-label`s on icon buttons (wishlist, quantity steppers, close)
- Product drawer uses `role="dialog"`, errors use `role="alert"`, toasts use `role="status"`
- Reduced-motion support
- Native `<select>`, `<input>` and `<button>` elements throughout, so the main flow works with a keyboard

---
