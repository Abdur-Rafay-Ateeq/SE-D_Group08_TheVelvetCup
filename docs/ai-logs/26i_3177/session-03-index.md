# Session 03 — `index.html` Landing Page

**Date:** 2026-11-27  
**Prompt Summary:**  
Create `index.html` at the project root for **The Velvet Cup** coffee shop web project using `css/style.css` and `js/app.js`, featuring semantic HTML5, responsive navbar/header, espresso hero section with primary CTAs, signature drinks with interactive cart buttons, ordering workflow highlights, multi-page quick-access cards, and footer.

## Changes Made
- Created `index.html` at the repository root (`d:\SE-D_Group08_TheVelvetCup\index.html`).
- Linked `css/style.css` in `<head>` and `<script src="js/app.js" defer></script>` before `</body>`.
- Built `<header class="site-header">` with inline SVG `.brand-mark`, `.nav-toggle` mobile button, and `.site-nav` links (`index.html`, `pages/menu.html`, `pages/customizer.html`, `pages/origins.html`, `pages/rewards.html`, `pages/reservations.html`, `pages/about.html`, `pages/bag.html` with live `[data-cart-count]` badge).
- Added `.page-hero--espresso` hero section with primary CTAs (`Explore Full Menu`, `Customize Your Drink`).
- Added **Signature Pours** (`.grid-3` cards) wired to `window.VelvetApp.addToCart(...)`, **How Ordering Works** (3-step cards), and **Explore The Velvet Cup** quick-access grid.
- Added `<footer class="site-footer">` with location/hours, copyright, and quick navigation links.

## Verification
- Checked HTML structure, relative asset/page paths (`css/style.css`, `js/app.js`, `pages/*.html`), and confirmed no external or missing image references are used.
