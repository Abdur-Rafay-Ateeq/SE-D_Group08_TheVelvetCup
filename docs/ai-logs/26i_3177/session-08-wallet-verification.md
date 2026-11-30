# Session 09 — Two-Step Wallet Verification & Checkout Hardening (`pages/bag.html`)

**Date:** 2026-11-28  
**Scope:** Harden `Advance Payment — Raast / JazzCash / EasyPaisa` in `pages/bag.html` with a two-step wallet + OTP verification flow.

## 1. Session Objective
- Prevent unverified, dummy, or random wallet numbers from confirming advance orders on `pages/bag.html` by requiring an explicit two-step verification before order placement.

## 2. Changes Implemented
- **Wallet Selector & Inputs**: Preserved `JazzCash`, `EasyPaisa`, and `Raast ID` selector pills, mobile wallet / Raast ID input, and account holder name input.
- **Two-Step `Verify Wallet` + Simulated OTP Flow**:
  - Clicking **Verify Wallet** validates the wallet number (`03[0-9]{9}` without repeating/fake sequences, or valid 24-character `PK` IBAN for `Raast ID`) and account holder name (`isValidPersonName`).
  - On valid input, reveals an inline 4-digit OTP prompt (`#wallet-otp-box`, demo OTP `1234`, **Confirm OTP** button, and a clear note that live carrier/wallet registration is simulated).
  - Confirming `1234` sets `walletVerified = true` and displays a **Verified ✓** badge.
  - Editing the wallet number, holder name, or switching wallet type calls `resetWalletVerification()` so the user must re-verify.
- **Strict `Place Order` Guard**:
  - `validateCheckoutForm()` blocks submission if `Advance Payment — Raast / JazzCash / EasyPaisa` is selected without `walletVerified === true`, displaying `"Please verify your wallet number and OTP before placing the order."` and focusing the verification control.

## 3. Guardrails & Verification
- Modified only `pages/bag.html` and created `docs/ai-logs/26i_3177/session-09-wallet-verification.md`; left `index.html`, `css/style.css`, `js/app.js`, `images/`, `pages/menu.html`, and `pages/customizer.html` untouched.
- Preserved Café Pickup / Home Delivery validation, Credit / Debit Card validation, and Deep Espresso / Velvet Gold / Warm Parchment styling.
