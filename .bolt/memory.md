# Project memory

## Product intent & audience

- E-commerce style React/Vite website (vite-react framework) with shopping bag, wishlist, addresses, checkout, and payment flow.
- Current state is a demo/assignment-grade site; user asked about deploying as-is.
- Real commerce capabilities (backend payments, order database, login, admin panel) are not present; potential future goal.

## Brand personality & voice

- Polished retail/shopping experience tone implied by bag, wishlist, checkout features.

## Visual design & UX direction

- Product imagery sourced from external Pexels URLs, requiring internet connectivity at runtime.

## Decisions, constraints & rationale

- Payments are fully mocked — no real money is processed.
- Bag, wishlist, and address data persist only in the visitor's browser (client-side/local storage); no server-side accounts or storage.
- No real order database, login system, or admin panel exists.
- Deployment path: Bolt's **Publish** button works as-is for demo/submission purposes; subsequent changes require **Publish → Update**.
- Rationale: keeps the app fully static/client-side so it can be hosted without backend infrastructure.

## Open questions & assumptions

- Does the user intend this as a demo/assignment, or do they eventually want real commerce functionality (real payments, orders, auth, admin)?
- If going production-grade: need backend for payments, order storage, and user accounts.
- Product images depend on external Pexels hosting; long-term reliability and licensing for production use unconfirmed.