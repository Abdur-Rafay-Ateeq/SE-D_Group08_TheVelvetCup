PROMPT: ****Build and finalize `pages/customizer.html` (The Velvet Cup — Interactive Drink Customizer) matching the exact editorial aesthetic, color palette (`#1A120E` Deep Espresso, `#C89D66` Velvet Gold, `#F7F2EB` Warm Parchment, `#FFFFFF` Card Cream), typography, and shared stylesheet/script structure of `pages/menu.html` (do NOT modify `index.html`, `assets/css/style.css`, `images/`, or any other team members' files).

Requirements for `pages/customizer.html`:
1. **Navigation & Footer (No "Home" Link):**
   - Header and footer must NOT include a "Home" link.
   - Include clean navigation links for `Menu` (`menu.html`), `Customizer` (`customizer.html`, marked active), and `Order Bag` (`bag.html`) with a live cart count badge synced with `localStorage`.
   - Use correct relative asset paths (`../images/...`, and link `../assets/css/style.css` or existing shared CSS cleanly without breaking other pages).

2. **URL Query / Pre-Selection Support:**
   - Support reading `?item=<drink-id-or-slug>` from the URL (e.g., when a user clicks "Customize" on a drink from `pages/menu.html`) so that drink is automatically pre-selected on load. Default to a signature house drink if no query parameter is provided.

3. **Two-Column Responsive Customizer Layout:**
   - **Left Column (Step-by-Step Builder):**
     - **Step 1 — Choose Base Drink:** Interactive selector cards/dropdown for signature drinks (using real local images from `../images/*.jpg` with `onerror` fallback to `../images/logo.jpg` and base PKR prices).
     - **Step 2 — Cup Size:** Small 8oz (+PKR 0), Medium 12oz (+PKR 100), Large 16oz (+PKR 180).
     - **Step 3 — Milk Pairing:** Whole Milk (+PKR 0), Oat Milk (+PKR 120), Almond Milk (+PKR 120), Soy Milk (+PKR 100), Black / No Milk (+PKR 0).
     - **Step 4 — Espresso & Roast:** House Velvet Blend, Single-Origin Ethiopia, Dark Roast, plus Espresso Shot option (Standard Double +PKR 0, Extra Shot +PKR 150, Decaf +PKR 0).
     - **Step 5 — Sweetness & Flavor Notes:** Unsweetened, Lightly Sweet, Classic Sweet, Vanilla Bean (+PKR 90), Salted Caramel (+PKR 90), Green Cardamom (+PKR 80).
     - **Step 6 — Temperature:** Hot Steamed, Iced, Iced (Less Ice).
     - Optional Barista Note text input (e.g., "Extra hot microfoam").
   - **Right Column (Sticky Live Cup Summary Card):**
     - Shows the selected drink's local photo (`../images/*.jpg`), drink name, live itemized breakdown of all chosen options, quantity stepper (`-` / `1` / `+`), real-time calculated total in `PKR`, a "Reset Defaults" button, and a primary **"Add Custom Drink to Bag"** button.

4. **Shared Cart / Bag Integration & Subtle Motion:**
   - Clicking "Add Custom Drink to Bag" saves the customized item (including its chosen size, milk, roast, shots, flavor, temperature, note, quantity, and unit/total PKR price) into the same `localStorage` cart key used by `pages/menu.html` and `js/app.js` / `pages/bag.html`.
   - Updates the header bag badge immediately and shows an accessible toast notification with a quick link to `bag.html`.
   - Include smooth scroll-reveal / subtle entrance transitions respecting `prefers-reduced-motion`.****

Verifying pages/customizer.html structure, asset paths, and VelvetApp integration.

Created customizer.html for The Velvet Cup Interactive Drink Customizer without modifying css/style.css, js/app.js, images/, or other pages.

Summary of What Was Built

  
Navigation & Footer (No "Home" Link):
  
  

  
Linked ../images/logo.jpg (favicon + header brand mark), ../css/style.css, and ../js/app.js (defer).

  
Header and footer include only Menu (menu.html), Customizer (customizer.html, active), and Order Bag (bag.html with live [data-cart-count]).

  

  
URL Query Pre-Selection (?item=...):
  
  

  
Reads ?item=<slug> via URLSearchParams to pre-select the matching drink from pages/menu.html (defaulting to Velvet Latte if omitted).

  

  
Two-Column Responsive Builder & Sticky Summary:
  
  

  
Left Column:
  
  

  
Base Drink selector cards for all 10 signature drinks with ../images/*.jpg, onerror fallback to ../images/logo.jpg, and base PKR prices.

  
Cup Size (Small 8oz, Medium 12oz +PKR 100, Large 16oz +PKR 180).

  
Milk Pairing (Whole Milk, Oat Milk +PKR 120, Almond Milk +PKR 120, Soy Milk +PKR 100, Black / No Milk).

  
Espresso & Roast (House Velvet Blend, Single-Origin Ethiopia, Dark Roast; Standard Double, Extra Shot +PKR 150, Decaf).

  
Sweetness & Flavor Notes (Unsweetened, Lightly Sweet, Classic Sweet, Vanilla Bean +PKR 90, Salted Caramel +PKR 90, Green Cardamom +PKR 80).

  
Temperature & Barista Note (Hot Steamed, Iced, Iced (Less Ice), plus optional note input).

  

  
Right Column: Sticky live cup summary card with drink photo, itemized breakdown, quantity stepper (- / +), real-time PKR total, Reset Defaults, and Add Custom Drink to Bag.

  

  
Shared Bag Integration & Accessibility:
  
  

  
Clicking Add Custom Drink to Bag saves the customized item into localStorage via window.VelvetApp.addToCart(...), pulses [data-cart-count], and displays an accessible confirmation banner with a link to bag.html.

  
Respects @media (prefers-reduced-motion: reduce).

  

  
Verification

  
Verified noHome=True, hasAssets=True, hasQuery=True, and hasBag=True on pages/customizer.html. Live browser testing was not run in this environment.