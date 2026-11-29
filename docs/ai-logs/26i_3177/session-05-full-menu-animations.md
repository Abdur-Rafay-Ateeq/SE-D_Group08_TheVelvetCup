****Upgrade the animations in `pages/menu.html` (and its scoped styles/script) for **The Velvet Cup** so menu cards and sections smoothly slide and fade into view as the user scrolls down the page, using `IntersectionObserver` paired with smooth CSS transitions.

### Scroll Slide-In Animation Requirements:
1. **Scroll Reveal (`IntersectionObserver`):**
   - Observe menu item cards (and section headers/controls if appropriate) so that as they enter the viewport while scrolling down, they transition smoothly from `opacity: 0; transform: translateY(22px) scale(0.985);` to `opacity: 1; transform: translateY(0) scale(1);`.
   - Use a smooth easing curve like `cubic-bezier(0.22, 1, 0.36, 1)` over ~420ms–550ms.
   - Add a subtle stagger index (`--i` or index-based delay, e.g., `0ms`, `55ms`, `110ms` within a visible batch) so items entering together slide in with a natural, crisp rhythm without feeling sluggish.
   - Once revealed (`is-visible` / `data-revealed="true"`), keep items visible so scrolling up and down again does not hide already-revealed cards.

2. **Filter, Search & Sort Compatibility:**
   - Whenever the user types in search, switches category tabs (`All`, `Drinks`, `Special Drinks`, `Pastries`), or changes sort (`High Popular to Low Popular`, `Price: Low to High`, `Price: High to Low`), re-run/refresh the observer cleanly so newly shown cards slide in smoothly and NO visible card ever stays stuck at `opacity: 0`.

3. **Keep Hover & Accessibility Intact:**
   - Keep card hover elevation and image zoom (`scale(1.04)`) smooth after the card is revealed.
   - Respect `@media (prefers-reduced-motion: reduce)` by showing all items immediately without slide/translate motion.
   - Keep all 15 menu items, `Rs.` prices, `../images/*.jpg` paths, `onerror` fallbacks (`../images/logo.jpg`), and `Featured` removal intact. Do NOT modify unrelated files (`index.html`, `images/*`, or other team pages).****

Upgraded the scroll-reveal animations in menu.html using IntersectionObserver and smooth CSS transitions:


  
Scroll Slide-In (IntersectionObserver):
  
  

  
Added .menu-card.reveal-ready (opacity: 0; transform: translateY(22px) scale(0.985)) transitioning to .is-visible (opacity: 1; transform: translateY(0) scale(1)) over 0.48s with cubic-bezier(0.22, 1, 0.36, 1).

  
Applied a batch stagger ((index % 3) * 55ms, i.e., 0ms, 55ms, 110ms) via --stagger and marked revealed cards with data-revealed="true" + obs.unobserve(entry.target) so scrolling back up never hides already-revealed cards.

  

  
Filter, Search & Sort Compatibility:
  
  

  
observeCards() disconnects and re-observes .menu-card elements at the end of renderMenu() so search, category tab switches, and sort changes (Popular: High to Low, Price: Low to High, Price: High to Low) animate newly rendered cards cleanly without leaving any card stuck at opacity: 0.

  

  
Hover & Reduced Motion:
  
  

  
Preserved .menu-card.reveal-ready.is-visible:hover elevation (translateY(-4px)) and image zoom (scale(1.04)), and updated @media (prefers-reduced-motion: reduce) so all cards render immediately at opacity: 1 without motion.