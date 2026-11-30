***Enhance **The Velvet Cup** landing experience (`index.html` and `css/style.css`) with smooth, modern visual polish and subtle animations while keeping existing theme styles intact and avoiding changes to unrelated pages or `js/app.js` unless strictly needed.

Requirements:
1. **Preserve Core Structure & Assets:**
   - Keep `images/logo.jpg` linked for both `<link rel="icon">` and `.brand-mark` in `<header>`, with `css/style.css` in `<head>` and `<script src="js/app.js" defer></script>` before `</body>`.
   - Do not modify files in `pages/` or break existing shared classes/variables used across the site.

2. **Animations & Micro-Interactions:**
   - **Hero & Section Entrance:** Add smooth fade-in and subtle upward slide motion on load/scroll so the page feels lively while ensuring no visible content ever stays stuck at `opacity: 0`.
   - **Cards & Buttons:** Add smooth hover lift (`translateY`), subtle warm espresso/gold shadow depth, and responsive button hover/active feedback across signature drinks, workflow steps, and exploration cards.
   - **Logo & Navigation:** Add subtle hover polish on `.brand-mark`, clean underline/highlight transitions on nav links, and smooth mobile menu drawer behavior.
   - **Add-to-Bag Feedback:** When a user clicks `[data-add-to-cart]`, trigger a crisp visual pop/pulse on `[data-cart-count]` and brief non-intrusive `"Added"` feedback on the button without breaking `window.VelvetApp.addToCart`.

3. **Quality & Accessibility:**
   - Ensure layout and animations remain smooth and responsive across desktop, tablet, and mobile with zero console or network errors.
   - Respect `@media (prefers-reduced-motion: reduce)` by disabling non-essential motion for users who prefer reduced motion.*** 

Verifying css/style.css brace balance and index.html asset/script hooks.

Enhanced index.html and style.css with smooth animations, hover polish, and interactive add-to-bag feedback while keeping app.js, logo.jpg, and pages/ untouched.

Summary of Enhancements

  
Hero & Section Entrance:
  
  

  
Added @keyframes velvetFadeUp to .page-hero on load in style.css.

  
Added progressive IntersectionObserver scroll-reveal (.reveal-pending / .is-revealed) for below-the-fold main > .section elements in index.html, with a 1800ms safety fallback so no section can stay stuck at opacity: 0.

  

  
Cards & Buttons:
  
  

  
Upgraded .card:hover to translateY(-4px) with warm espresso/gold shadow depth (0 12px 28px rgba(44, 30, 22, 0.12)) and gold border tint.

  
Added subtle hover lift, active press (scale(0.98)), warm button shadows on .btn-primary / .btn-gold, and .btn.is-added styling.

  

  
Logo & Navigation:
  
  

  
Added subtle scale/tilt and gold ring glow on .brand:hover .brand-mark / .brand:hover img.

  
Added animated gold underline (::after scaleX) on nav links and .site-nav.has-nav-toggle.is-open slide-down animation (velvetNavSlide) with stacked mobile links under 768px.

  

  
Add-to-Bag Feedback & Accessibility:
  
  

  
Clicking [data-add-to-cart] triggers window.VelvetApp.addToCart(...), pulses [data-cart-count] via .cart-pop (@keyframes velvetCartPop), and temporarily sets the button to "Added ✓" (.is-added) for 1200ms.

  
Preserved and extended @media (prefers-reduced-motion: reduce) so .reveal-pending remains visible and non-essential animations/transitions are disabled.

  

  
Verification

  
Verified css/style.css brace balance (107/107) and confirmed images/logo.jpg, css/style.css, js/app.js, and index.html asset/script hooks (AssetsAndHooks: True). Live browser rendering was not run in this environment.