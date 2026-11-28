***Build the complete Full Menu experience for **The Velvet Cup** (`pages/menu.html`) and populate item visuals in `images/` in one clean, thorough pass without modifying unrelated files (`index.html` or other team members' pages).

### 1. Visual Assets in Root `images/` Folder
Create/save image files inside the root `images/` folder for all 15 menu items using these exact filenames:
- Drinks:
  `velvet-latte.jpg`, `classic-espresso.jpg`, `spanish-latte.jpg`, `flat-white.jpg`, `vanilla-cortado.jpg`
- Special Drinks:
  `gold-cold-brew.jpg`, `spiced-mocha.jpg`, `iced-hazelnut-latte.jpg`, `iced-matcha-latte.jpg`, `salted-caramel-brew.jpg`
- Pastries:
  `butter-croissant.jpg`, `dark-choc-tart.jpg`, `almond-pastry.jpg`, `cinnamon-roll.jpg`, `lemon-pound-slice.jpg`

How to handle images cleanly:
- First try to fetch/generate/save real coffee & pastry images into those exact `images/*.jpg` files.
- If external download is unavailable or fails, generate crisp, warm coffee-house artwork/images saved under those exact filenames in `images/` AND attach an `onerror` fallback on every `<img ...>` pointing to `../images/logo.jpg` so broken image icons (`404`) never appear.

### 2. Page Setup, Paths & Navigation (`pages/menu.html`)
- Since this file is inside `pages/`, use `../images/logo.jpg` for `<link rel="icon">` and the header logo.
- Link `../css/style.css` and `../js/app.js` (with `defer`), plus page-specific styling/script cleanly scoped to `pages/menu.html`.
- Keep the navigation bar clean and focused on:
  - Home (`../index.html`)
  - Full Menu (`menu.html` — active state)
  - Drink Customizer (`customizer.html`)
  - Order Bag (`bag.html` — showing live item count)

### 3. Search, Category Filter, Price Sort & Exact Items
Include interactive controls at the top of the menu section:
- Search input (filters items live by name, tasting notes, or category).
- Category filter buttons/tabs: `All`, `Drinks`, `Special Drinks`, `Pastries`.
- Price sort dropdown: `Featured`, `Price: Low to High`, `Price: High to Low`.

Include all 15 items below with exact names, prices in `Rs.`, short tasting notes, `../images/<file>.jpg`, `Customize` link (`customizer.html?item=<slug>`), and `Add to Bag` button. Mark the prototype popular items with a visible `Popular` badge:

**Drinks:**
1. `Velvet Latte` (Popular) — `Rs. 850` — `../images/velvet-latte.jpg` — Double espresso with silky steamed milk and a smooth velvet finish.
2. `Classic Espresso` (Popular) — `Rs. 450` — `../images/classic-espresso.jpg` — Rich, balanced espresso shot pulled for warm crema and bold depth.
3. `Spanish Caramel Latte` — `Rs. 890` — `../images/spanish-latte.jpg` — Velvety espresso layered with sweet condensed milk and golden caramel.
4. `Flat White` — `Rs. 720` — `../images/flat-white.jpg` — Fine micro-foam milk poured over a double ristretto for a creamy pour.
5. `Vanilla Bean Cortado` — `Rs. 680` — `../images/vanilla-cortado.jpg` — Equal parts bold espresso and warm milk with aromatic vanilla bean.

**Special Drinks:**
6. `Gold Cold Brew` (Popular) — `Rs. 740` — `../images/gold-cold-brew.jpg` — Slow-steeped cold brew with smooth caramel-cocoa notes and clean finish.
7. `Spiced Velvet Mocha` (Popular) — `Rs. 920` — `../images/spiced-mocha.jpg` — Dark cocoa and subtle warm spice blended with espresso and velvety milk.
8. `Iced Hazelnut Latte` — `Rs. 880` — `../images/iced-hazelnut-latte.jpg` — Chilled espresso over ice with roasted hazelnut sweetness and creamy milk.
9. `Iced Matcha Cream Latte` — `Rs. 900` — `../images/iced-matcha-latte.jpg` — Ceremonial green tea whisked over cold milk and topped with light cream.
10. `Salted Caramel Cold Foam Brew` — `Rs. 820` — `../images/salted-caramel-brew.jpg` — Crisp cold brew crowned with a sweet-and-salted velvet cold foam cap.

**Pastries:**
11. `Butter Croissant` (Popular) — `Rs. 520` — `../images/butter-croissant.jpg` — Flaky, golden-layered butter pastry baked fresh for a crisp exterior.
12. `Dark Chocolate Tart` (Popular) — `Rs. 580` — `../images/dark-choc-tart.jpg` — Crisp pastry shell filled with rich, glossy dark chocolate ganache.
13. `Almond Bostock` — `Rs. 640` — `../images/almond-pastry.jpg` — Warm toasted almond cream pastry with delicate nutty sweetness.
14. `Cinnamon Swirl Roll` — `Rs. 560` — `../images/cinnamon-roll.jpg` — Soft rolled pastry swirled with warm cinnamon sugar and light glaze.
15. `Lemon Glaze Pound Slice` — `Rs. 490` — `../images/lemon-pound-slice.jpg` — Tender citrus loaf slice finished with a bright vanilla-lemon glaze.

### 4. Transitions, Micro-Interactions & Animations
Implement smooth, purposeful CSS transitions and keyframe animations (duration ~200ms–450ms, easing `cubic-bezier(0.22, 1, 0.36, 1)`):
- **Initial Load Entrance:** Staggered fade-up (`opacity: 0` + `translateY(14px)` -> `opacity: 1` + `translateY(0)`) for header/controls and visible menu cards.
- **Card Hover & Image Zoom:** Smooth card lift (`translateY(-4px)`), warm shadow transition, and subtle image zoom (`transform: scale(1.04)`) inside `overflow: hidden` image frame.
- **Category Tab & Filter Transition:** Smooth active state transition on category buttons and clean fade/settling transition when search, category, or sort updates the grid.
- **Add to Bag Feedback:** Clicking `Add to Bag` updates bag storage cleanly, briefly switches button state/label (e.g., `"Added ✓"`), and triggers a quick scale-pop animation on the navbar bag counter.
- **Reduced Motion & Cleanliness:** Include `@media (prefers-reduced-motion: reduce)` to disable non-essential motion, and verify zero console (`F12` Console) or network (`404`) errors.***

Created menu.html and generated all 15 menu item .jpg visuals inside images/ without modifying index.html, css/style.css, or js/app.js.

Summary of What Was Added

  

  

Menu Visuals (images/*.jpg):


  

  
Generated 15 coffee-house artwork .jpg images (800×500) in images/ for every requested filename:
  
  

  
Drinks: velvet-latte.jpg, classic-espresso.jpg, spanish-latte.jpg, flat-white.jpg, vanilla-cortado.jpg

  
Special Drinks: gold-cold-brew.jpg, spiced-mocha.jpg, iced-hazelnut-latte.jpg, iced-matcha-latte.jpg, salted-caramel-brew.jpg

  
Pastries: butter-croissant.jpg, dark-choc-tart.jpg, almond-pastry.jpg, cinnamon-roll.jpg, lemon-pound-slice.jpg

  

  
Attached onerror fallback on every card <img> to ../images/logo.jpg so broken image icons cannot appear.

  

  

  

  

Full Menu Page (menu.html):


  

  
Paths & Navbar: Linked ../images/logo.jpg (favicon + header brand mark), ../css/style.css, and ../js/app.js (defer), with navigation links for Home (../index.html), Full Menu (menu.html, active), Drink Customizer (customizer.html), and Order Bag (bag.html with live [data-cart-count]).

  
Interactive Controls & All 15 Items: Live search input (#menu-search), category filter tabs (All, Drinks, Special Drinks, Pastries), price sort dropdown (Featured, Price: Low to High, Price: High to Low), live item counter, empty state with reset button, Popular badges on the 6 popular items, Rs. pricing, Customize links (customizer.html?item=<slug>), and Add to Bag buttons wired to window.VelvetApp.addToCart(...).

  
Animations & Accessibility: Staggered menuFadeUp entrance (cubic-bezier(0.22, 1, 0.36, 1)), card hover lift with .card-media zoom (scale(1.04)), smooth filter settling, "Added ✓" button state + .cart-pop badge pulse, and @media (prefers-reduced-motion: reduce) support.

  

  

  
Verification

  
Verified all 15 item .jpg files plus logo.jpg exist in images/ with non-zero size (MissingFiles: 0) and are referenced in pages/menu.html (MissingRefs: 0). Live browser console/network testing was not run in this environment.