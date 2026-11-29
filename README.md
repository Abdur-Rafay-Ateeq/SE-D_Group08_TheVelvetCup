# The Velvet Cup — Coffee House Web Application (`SE-D_Group08_TheVelvetCup`)

**Theme / Category:** Coffee shop with loyalty programme (Food)  
**Course:** Introduction to Information & Communication Technologies (IICT) — Fall 2026  
**Institution:** FAST-NUCES Islamabad (Section D, Group 08)

A multi-page specialty coffee house web application for **The Velvet Cup**, featuring an interactive menu, signature drink customizer, shared `localStorage` order bag & checkout, gallery, story, and Velvet Rewards tracking.

## Links

- **Live Website:** `[TBD — Add deployed URL]`
- **Google Form:** `[TBD — Add usability feedback form URL]`

## Project Structure

- `index.html` — Landing / Home page
- `pages/` — Inner web pages (`pages/menu.html`, `pages/customizer.html`, `pages/bag.html`, `pages/gallery.html`, `pages/story.html`, `pages/contact-faq.html`, `pages/location.html`, `pages/reviews.html`)
- `assets/css/` & `css/` — Shared and page stylesheets
- `assets/js/` & `js/` — Shared vanilla JS state & UI helpers
- `images/` — Brand logo, menu visuals, and gallery imagery
- `docs/` — Prototype photos, usability feedback photos/report, and Antigravity CLI (`agy`) logs

## Team Contributions

| Name | Roll Number | Pages Built | Features Built |
| --- | --- | --- | --- |
| Abdur Rafay Ateeq | `26i-3177` | `pages/menu.html`, `pages/customizer.html`, `pages/bag.html` *(plus shared `css/style.css`, `js/app.js`)* | 15-item searchable/filterable/sortable menu, 6-step drink customizer with live SVG cup preview, `localStorage` cart & checkout with distance-based delivery, promo codes, and digital receipt modal |
| Areeba Riaz | `26i-3301` | `index.html`, `pages/gallery.html`, `pages/story.html` | Open/Closed shop hours badge, drink customizer popup, Tasting Club signup with VIP pass, gallery category buttons, search bar & fullscreen photo popup, coffee bean tabs, team cards, mobile menu |
| M Awais Haider | `26i-3192` | `[TBD]` | `[TBD]` |
| Ahmed Ali Bhatti | `[TBD]` | `[TBD]` | `[TBD]` |
| M. Khubaib | `26i-3181` | `pages/reviews.html`, `pages/location.html`, `pages/contact-faq.html` | Data-driven customer reviews with rating filter & `localStorage` submission, live Open/Closed status & weekly hours with map, validated contact form with character counter & reference ID generator, and live-searchable FAQ accordion |

## Implemented Features

| Feature | Category | Page | Member |
| --- | --- | --- | --- |
| 15-item menu grid with `Popular` badges, `Rs.` pricing, and `../images/*.jpg` visuals | Data & Display | `pages/menu.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Live SVG cup preview reacting to cup size, milk tint, steam/ice, and extra shots | Data & Display | `pages/customizer.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Printable Digital Barista Ticket modal with Order ID, items, delivery fee, and payment status | Data & Display | `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Live menu search input, category tabs (`All`, `Drinks`, `Special Drinks`, `Pastries`), and sort dropdown | Forms & Input | `pages/menu.html` | Abdur Rafay Ateeq (`26i-3177`) |
| 6-step drink builder (base drink, size, milk, roast/shots, flavor, temperature, barista note) | Forms & Input | `pages/customizer.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Checkout form with Café Pickup / Home Delivery fields, promo input, and wallet/card payment sub-forms | Forms & Input | `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Shared `VelvetApp` `localStorage` state for cart (`velvetCup_cart`), account/points, and order history | State & Memory | `js/app.js` | Abdur Rafay Ateeq (`26i-3177`) |
| Cross-tab & back-navigation cart badge sync (`storage` and `pageshow` events) | State & Memory | `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| `Add to Bag` toast notifications, `"Added ✓"` button state, and navbar badge pulse | Interaction | `pages/menu.html`, `js/app.js` | Abdur Rafay Ateeq (`26i-3177`) |
| Sliding cup size pill indicator, `IntersectionObserver` scroll-reveal, and `"Load Sample Tasting Bag"` | Interaction | `pages/customizer.html`, `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Itemized `Undo Remove` 5-second toast bar and 1-click `"Pair With Your Pour"` pastry upsells | Interaction | `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Two-step wallet registration check (`Check / Continue`) and simulated OTP authorization (`1234`) | Interaction | `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| `Popular: High to Low` (`popularityScore`) and price sorting (`Low to High` / `High to Low`) | Logic & Calculation | `pages/menu.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Real-time unit/total `PKR` calculation with animated counter (`requestAnimationFrame`) | Logic & Calculation | `pages/customizer.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Distance-based Islamabad delivery fee (`PKR 100`–`300`), `5% GST`, `VELVET10`/`FIRSTCUP` promos, and Velvet Points | Logic & Calculation | `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Strict checkout validation (`isValidPersonName`, `isValidPakPhone`, `isValidCardNumber`, `isValidExpiry`) | Logic & Calculation | `pages/bag.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Responsive CSS Grid/Flexbox layouts (`1100px` container), mobile nav toggle, and `prefers-reduced-motion` | Responsive & Accessible | `css/style.css`, `pages/*.html` | Abdur Rafay Ateeq (`26i-3177`) |
| Signature Pours drinks, Gallery photos & team member cards | Data & Display | Home, Gallery, Our Story | Areeba Riaz (`26i-3301`) |
| Velvet Tasting Club signup form & Gallery search bar | Forms & Input | Home, Gallery | Areeba Riaz (`26i-3301`) |
| Remembering VIP pass (`VELVET15`), selected category & coffee bean choice after page refresh | State & Memory | Home, Gallery, Our Story | Areeba Riaz (`26i-3301`) |
| Drink customize popup, gallery category buttons, fullscreen photo popup & coffee bean tabs | Interaction | Home, Gallery, Our Story | Areeba Riaz (`26i-3301`) |
| Live Open/Closed shop hours, custom drink price, photo count & years since 2021 | Logic & Calculation | Home, Gallery, Our Story | Areeba Riaz (`26i-3301`) |
| Mobile menu button, `Escape` key to close photo popup, image `alt` text & no-results message | Responsive & Accessible | All 3 Pages | Areeba Riaz (`26i-3301`) |
| Data-driven customer reviews grid with star ratings and category/rating filter | Data & Display | `pages/reviews.html` | M. Khubaib (`26i-3181`) |
| Contact Us form with live inline validation, email check, and `0 / 500` character counter | Forms & Input | `pages/contact-faq.html` | M. Khubaib (`26i-3181`) |
| Persistent user-submitted reviews and contact inquiry submissions saved in `localStorage` | State & Memory | `pages/reviews.html`, `pages/contact-faq.html` | M. Khubaib (`26i-3181`) |
| Interactive FAQ accordion with `aria-expanded` states and live keyword search filter | Interaction | `pages/contact-faq.html` | M. Khubaib (`26i-3181`) |
| Real-time Open/Closed café status calculator and unique inquiry Reference ID generator (`VC-2026-XXXX`) | Logic & Calculation | `pages/location.html`, `pages/contact-faq.html` | M. Khubaib (`26i-3181`) |
| Responsive desktop/mobile layouts, high-contrast active navbar pill, and accessible hero headings | Responsive & Accessible | `pages/reviews.html`, `pages/location.html`, `pages/contact-faq.html` | M. Khubaib (`26i-3181`) |
