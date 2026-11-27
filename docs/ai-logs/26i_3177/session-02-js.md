***Create js/app.js for The Velvet Cup, a 15-page specialty coffee house web application. Use localStorage to manage shared state across all pages:

Order Bag / Cart (addToCart, removeFromCart, updateQuantity, getCartTotals with subtotal, tax, and item count badge update in navbar).

Loyalty Rewards & Account (velvetPoints, active subscription tier, order history, and account profile state).

Shared UI Helpers (active nav link highlighter, mobile menu toggle, toast notifications when items are added/updated, and currency formatting in PKR).
Expose a clean global VelvetApp object and auto-initialize header badges on DOMContentLoaded. Keep it pure vanilla JS with zero external dependencies.***

Verifying js/app.js syntax.

Checking brace and parenthesis balance in js/app.js.

Created app.js using pure vanilla JavaScript with zero external dependencies, exposing a global window.VelvetApp API backed by localStorage.

Summary of VelvetApp Features

  
Order Bag / Cart (velvetCup_cart):
  
  

  
getCart(), addToCart(item, quantity), removeFromCart(idOrKey), updateQuantity(idOrKey, quantity), clearCart()

  
getCartTotals(taxRate = 0.16) returning { itemCount, subtotal, tax, taxRate, total, formatted }

  
updateCartBadge() automatically syncing navbar badge elements ([data-cart-count], #cart-count, .cart-badge, .cart-count) and dispatching custom velvet:cart-updated events

  

  
Loyalty Rewards & Account (velvetCup_account, velvetCup_orders):
  
  

  
getAccount(), updateAccount(updates) managing profile fields (name, email, phone, favoriteDrink, velvetPoints, subscriptionTier, memberSince)

  
getVelvetPoints(), addVelvetPoints(points, reason), redeemVelvetPoints(points), setSubscriptionTier(tierName), updatePointsBadge()

  
getOrderHistory() and placeOrder(customerDetails) creating order records, awarding 1 Velvet Point per PKR 50 spent, and clearing the cart

  

  
Shared UI Helpers & Auto-Init:
  
  

  
formatPKR(amount) for PKR currency formatting

  
highlightActiveNav() matching the current page filename against header nav a, .site-nav a and applying .active + aria-current="page"

  
initMobileMenu() toggling .is-open and aria-expanded on .nav-toggle / [data-nav-toggle] with Escape support

  
showToast(message, type, duration) rendering self-styled toast notifications in #velvet-toast-container

  
Auto-initializes VelvetApp.init() on DOMContentLoaded (or immediately if the DOM is already ready)

  

  
Verification

  
Verified brace and parenthesis balance (Braces: 99/99 | Parens: 279/279). node --check could not run because node is not installed in this environment, and no HTML pages exist in the repository yet for live browser testing.