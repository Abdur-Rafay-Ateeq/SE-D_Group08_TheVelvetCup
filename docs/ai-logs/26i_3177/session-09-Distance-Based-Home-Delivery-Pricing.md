PROMPT: ****Update ONLY `pages/bag.html` (do NOT modify `index.html`, `assets/css/style.css`, `images/`, `pages/menu.html`, `pages/customizer.html`, or session markdown files) so that **Home Delivery** charges and estimated delivery time are calculated dynamically based on the distance of the selected Sector / Area from the F-7 Markaz café bar.

Requirements for `pages/bag.html`:
1. **Distance-Based Delivery Fee Calculation (From F-7 Markaz):**
   - Map each selectable Sector / Area in the Home Delivery dropdown to an approximate distance in `km` from F-7 Markaz and compute the delivery fee dynamically (for example: base fee + per-km rate, or clean distance tiers):
     - **Nearby (`<= 3 km`, e.g., `F-7`, `F-6`, `F-8`, `E-7`):** lower delivery fee (e.g., `PKR 100` / `~15–20 mins`)
     - **Mid-Range (`3.1–7 km`, e.g., `F-10`, `F-11`, `G-6`, `G-7`, `G-8`, `G-9`):** moderate delivery fee (e.g., `PKR 150–220` / `~25–35 mins`)
     - **Farther (`> 7 km`, e.g., `G-10`, `G-11`, `I-8`):** higher delivery fee (e.g., `PKR 250–300` / `~35–45 mins`)
   - Whenever the user switches between `Café Pickup` (`PKR 0` delivery fee) and `Home Delivery` or changes the Sector / Area dropdown, immediately recalculate and update:
     - The displayed distance (`km`) and estimated delivery window next to the sector selection
     - The `Delivery Fee` line item in the Order Summary
     - The `Grand Total` (including subtotal, promo discount if active, and dynamic delivery fee)

2. **Receipt & Validation Consistency:**
   - Keep strict validation for Sector/Area, street address, Pakistani phone number (`03XXXXXXXXX`), guest name, and payment methods (including wallet registration/transaction checks without re-adding the removed `REGISTERED ONLINE ACCOUNT FOUND` or `TRANSACTION AUTHORIZED ✓` UI badges).
   - Display the selected sector, distance/delivery fee, and updated total accurately inside the Digital Order Receipt Modal.
   - Preserve Deep Espresso (`#1A120E`), Velvet Gold (`#C89D66`), and Warm Parchment (`#F7F2EB`) styling and zero console errors.****

Updated bag.html so Home Delivery charges and estimated delivery times are calculated dynamically by distance from F-7 Markaz, without modifying any other files:


  
Distance-Based Delivery Fee & ETA (SECTOR_RATES):
  
  

  
Nearby (<= 3 km): F-7 (1.0 km), F-6 (2.2 km), F-8 (2.5 km), E-7 (2.8 km) → PKR 100 (15–20 mins).

  
Mid-Range (3.1–7 km): G-7 (3.4 km, PKR 160), G-6 (3.8 km, PKR 160), G-8 (4.6 km, PKR 180), F-10 (5.2 km, PKR 190), G-9 (5.8 km, PKR 200), F-11 (6.8 km, PKR 220) (25–35 mins).

  
Farther (> 7 km): G-10 (7.4 km, PKR 250), G-11 (8.6 km, PKR 280), I-8 (9.2 km, PKR 300) (35–45 mins).

  

  
Live Recalculation & Receipt Integration:
  
  

  
Switching between Café Pickup (PKR 0) and Home Delivery (By Distance) or changing #delivery-sector immediately updates #delivery-distance-info (~X.X km from F-7 Markaz · Est. ... · Fee: PKR ...), Delivery Fee, Grand Total, and the Place Order button.

  
The Digital Order Receipt Modal (#ticket-meta) reflects the selected sector, distance, ETA, and delivery fee.