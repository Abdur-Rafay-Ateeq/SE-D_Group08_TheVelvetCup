# Session 08 — Online Wallet Registration Check & Transaction Flow (`pages/bag.html`)

**Date:** 2026-11-28  
**Scope:** Implement online wallet registration lookup and transaction authorization for `Advance Payment — Raast / JazzCash / EasyPaisa` in `pages/bag.html`.

## 1. Session Objective
- Handle unregistered wallet numbers with a clear `"User / Number not registered"` block and reveal the online transaction authorization step only for registered accounts.

## 2. Changes Implemented
- **Wallet Lookup & Unregistered State**:
  - Added **Check / Continue** (`#verify-wallet-btn`) with a brief `"Checking wallet registration..."` loading state.
  - Unregistered/test patterns (`03000000000`, `03111111111`, `03222222222`, `03333333333`, or numbers ending in `0000` / `9999`) display `"User / Number not registered on [Selected Wallet]."` and keep transaction authorization locked.
- **Registered Account & Online Transaction Method**:
  - Registered numbers display **Registered Online Account Found** and reveal `#wallet-otp-box` with **Online Transaction Method** (`In-App Payment Push / MPIN Approval` or `4-Digit Transaction PIN / OTP`), demo code `1234`, and **Authorize** button.
- **State Reset & Strict `Place Order` Guard**:
  - Editing the wallet number, holder name, or switching wallet provider resets `walletRegistered` and `walletVerified`.
  - `validateCheckoutForm()` blocks order placement if the number is unregistered or transaction authorization is incomplete.

## 3. Guardrails & Verification
- Modified only `pages/bag.html` and `docs/ai-logs/26i_3177/session-08-bag.md`; left `index.html`, `css/style.css`, `js/app.js`, `images/`, `pages/menu.html`, and `pages/customizer.html` untouched.
- Preserved Café Pickup / Home Delivery, Credit / Debit Card validation, and Deep Espresso / Velvet Gold / Warm Parchment styling.
