# Session 08 — Order Bag & Checkout (`pages/bag.html`)

**Date:** 2026-11-28  
**Scope:** Build and finalize `pages/bag.html` for **The Velvet Cup** specialty coffee house web application.

## 1. Session Objective & Scope
- Implemented `pages/bag.html` as the Order Bag & Checkout experience, completing the 3-page customer ordering flow (`pages/menu.html` -> `pages/customizer.html` -> `pages/bag.html`).
- Preserved the existing shared CSS (`css/style.css`), shared state layer (`js/app.js`), `images/`, `index.html`, and other team members' files without modification.

## 2. Key Features Implemented
- **Shared `localStorage` Cart Sync**: Reads and normalizes both standard menu items and customized drinks from `velvetCup_cart` via `window.VelvetApp` (with direct `localStorage` fallback), syncing across `storage` and `pageshow` events.
- **Empty Bag & Sample Tasting Helper**: Includes an empty-bag state with a **Load Sample Tasting Bag** button to populate a sample custom latte and croissant in 1 click.
- **Itemized Bag Controls & Undo Remove**: Supports `-` / `+` quantity steppers, live line-item `PKR` totals, `"Edit in Customizer →"` links (`customizer.html?item=<slug>`), slide-out item removal, and a 5-second **Undo Remove** toast bar.
- **Pair With Your Pour Upsells**: 3 pastry quick-add cards (*Almond Butter Croissant*, *Cardamom Pistachio Biscotti*, *Dark Chocolate Tart*) with 1-click `+ Add` buttons.
- **Fulfillment & Guest Preferences**: Animated sliding toggle between **Café Pickup (F-7 Markaz Bar)** and **Lounge Table Service** (revealing a table selector), pickup time, guest name, contact, and allergy/packaging note.
- **Sticky Summary, Promo Codes & Velvet Rewards**: Live `PKR` Subtotal, Promo Discount (`VELVET10` for 10% off, `FIRSTCUP` for PKR 200 off with shake feedback on invalid codes), `5% GST`, Grand Total, animated Velvet Points progress bar (`+1 pt per PKR 10`), and payment method selector.
- **Digital Barista Ticket Modal**: Submitting a valid order clears `localStorage`, resets the navbar badge to `0`, and opens a printable (`window.print()`) perforated Digital Barista Ticket modal.

## 3. UI/UX, Navigation & Motion Architecture
- Aligned with the `#1A120E` Deep Espresso, `#C89D66` Velvet Gold, `#F7F2EB` Warm Parchment, `#FFFFFF` Card Cream, and `#2B1E17` Roast Slate palette with `Playfair Display` + `Plus Jakarta Sans` typography.
- Removed any `Home` link from both `<header>` and `<footer>` in `pages/bag.html`, keeping only `Menu`, `Customizer`, and `Order Bag` (active).
- Added `@media (prefers-reduced-motion: reduce)` support to disable non-essential animations and transitions.

## 4. Verification & Cross-Page Integration
- Verified `pages/bag.html` links `../css/style.css`, `../js/app.js`, and `../images/logo.jpg` (with `onerror` fallbacks on all item thumbnails), contains no `Home` link, and integrates with `window.VelvetApp` cart methods.
