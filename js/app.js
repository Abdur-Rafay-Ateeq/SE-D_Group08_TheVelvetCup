/**
 * The Velvet Cup — Shared Application State & UI Helpers
 * Pure vanilla JS (zero dependencies) using localStorage across all 15 pages.
 */
(function (window, document) {
  "use strict";

  const STORAGE_KEYS = {
    CART: "velvetCup_cart",
    ACCOUNT: "velvetCup_account",
    ORDERS: "velvetCup_orders",
  };

  const DEFAULT_TAX_RATE = 0.16; // 16% GST
  const PKR_PER_POINT = 50; // 1 Velvet Point earned per PKR 50 spent

  const DEFAULT_ACCOUNT = {
    name: "Velvet Guest",
    email: "",
    phone: "",
    favoriteDrink: "Velvet Cortado",
    velvetPoints: 0,
    subscriptionTier: "None",
    memberSince: new Date().toISOString().slice(0, 10),
  };

  /* ------------------------------------------------------------------------
     Storage Helpers
     ------------------------------------------------------------------------ */
  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return clone(fallback);
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : clone(fallback);
    } catch (err) {
      return clone(fallback);
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function buildItemKey(item) {
    if (item.key) return String(item.key);
    const id = String(item.id || item.name || "item").trim();
    const size = item.size ? String(item.size).trim() : "";
    const milk = item.milk ? String(item.milk).trim() : "";
    return [id, size, milk].filter(Boolean).join("::");
  }

  /* ------------------------------------------------------------------------
     Currency & Formatting
     ------------------------------------------------------------------------ */
  function formatPKR(amount) {
    const num = Number(amount);
    const safe = Number.isFinite(num) ? Math.round(num) : 0;
    try {
      const formatted = new Intl.NumberFormat("en-PK", {
        maximumFractionDigits: 0,
      }).format(safe);
      return "PKR " + formatted;
    } catch (err) {
      return "PKR " + safe.toLocaleString();
    }
  }

  /* ------------------------------------------------------------------------
     Order Bag / Cart Management
     ------------------------------------------------------------------------ */
  function getCart() {
    const cart = readStorage(STORAGE_KEYS.CART, []);
    return Array.isArray(cart) ? cart : [];
  }

  function saveCart(cart) {
    writeStorage(STORAGE_KEYS.CART, cart);
    updateCartBadge();
    dispatchStateEvent("velvet:cart-updated", {
      cart: cart,
      totals: getCartTotals(),
    });
  }

  function addToCart(item, quantity) {
    if (!item || (!item.id && !item.name)) {
      return getCart();
    }

    const qty = Math.max(1, Math.floor(Number(quantity) || Number(item.quantity) || 1));
    const price = Math.max(0, Number(item.price) || 0);
    const key = buildItemKey(item);
    const cart = getCart();
    const existing = cart.find(function (entry) {
      return entry.key === key || (entry.id && item.id && entry.id === item.id && !item.size && !item.milk && !entry.size && !entry.milk);
    });

    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({
        key: key,
        id: item.id || key,
        name: String(item.name || "Specialty Beverage"),
        price: price,
        quantity: qty,
        size: item.size || "",
        milk: item.milk || "",
        notes: item.notes || "",
        image: item.image || "",
      });
    }

    saveCart(cart);
    showToast("Added " + (item.name || "item") + " to your bag.", "success");
    return cart;
  }

  function removeFromCart(idOrKey) {
    const target = String(idOrKey);
    const cart = getCart();
    const removed = cart.find(function (entry) {
      return entry.key === target || String(entry.id) === target;
    });
    const next = cart.filter(function (entry) {
      return entry.key !== target && String(entry.id) !== target;
    });

    if (next.length !== cart.length) {
      saveCart(next);
      showToast(
        "Removed " + (removed ? removed.name : "item") + " from your bag.",
        "info"
      );
    }
    return next;
  }

  function updateQuantity(idOrKey, quantity) {
    const target = String(idOrKey);
    const qty = Math.floor(Number(quantity));

    if (!Number.isFinite(qty) || qty <= 0) {
      return removeFromCart(target);
    }

    const cart = getCart();
    const item = cart.find(function (entry) {
      return entry.key === target || String(entry.id) === target;
    });

    if (!item) return cart;

    item.quantity = qty;
    saveCart(cart);
    showToast("Updated " + item.name + " quantity to " + qty + ".", "info");
    return cart;
  }

  function clearCart() {
    saveCart([]);
    return [];
  }

  function getCartTotals(taxRate) {
    const rate =
      typeof taxRate === "number" && taxRate >= 0 ? taxRate : DEFAULT_TAX_RATE;
    const cart = getCart();

    let itemCount = 0;
    let subtotal = 0;

    cart.forEach(function (item) {
      const q = Math.max(0, Number(item.quantity) || 0);
      const p = Math.max(0, Number(item.price) || 0);
      itemCount += q;
      subtotal += q * p;
    });

    const tax = Math.round(subtotal * rate);
    const total = Math.round(subtotal + tax);

    return {
      itemCount: itemCount,
      subtotal: Math.round(subtotal),
      tax: tax,
      taxRate: rate,
      total: total,
      formatted: {
        subtotal: formatPKR(subtotal),
        tax: formatPKR(tax),
        total: formatPKR(total),
      },
    };
  }

  function updateCartBadge() {
    const totals = getCartTotals();
    const badges = document.querySelectorAll(
      "[data-cart-count], #cart-count, .cart-badge, .cart-count"
    );

    badges.forEach(function (el) {
      el.textContent = String(totals.itemCount);
      el.setAttribute(
        "aria-label",
        totals.itemCount + (totals.itemCount === 1 ? " item in bag" : " items in bag")
      );
      if (el.hasAttribute("data-hide-empty")) {
        el.hidden = totals.itemCount === 0;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Loyalty Rewards, Subscription & Account State
     ------------------------------------------------------------------------ */
  function getAccount() {
    const stored = readStorage(STORAGE_KEYS.ACCOUNT, DEFAULT_ACCOUNT);
    return Object.assign({}, DEFAULT_ACCOUNT, stored || {});
  }

  function updateAccount(updates) {
    const current = getAccount();
    const next = Object.assign({}, current, updates || {});
    next.velvetPoints = Math.max(0, Math.floor(Number(next.velvetPoints) || 0));
    writeStorage(STORAGE_KEYS.ACCOUNT, next);
    updatePointsBadge();
    dispatchStateEvent("velvet:account-updated", next);
    return next;
  }

  function getVelvetPoints() {
    return getAccount().velvetPoints;
  }

  function addVelvetPoints(points, reason) {
    const delta = Math.max(0, Math.floor(Number(points) || 0));
    if (delta === 0) return getVelvetPoints();
    const account = updateAccount({
      velvetPoints: getAccount().velvetPoints + delta,
    });
    showToast(
      "+" + delta + " Velvet Points" + (reason ? " (" + reason + ")" : "") + "!",
      "success"
    );
    return account.velvetPoints;
  }

  function redeemVelvetPoints(points) {
    const cost = Math.max(0, Math.floor(Number(points) || 0));
    const current = getAccount().velvetPoints;

    if (cost <= 0) {
      return { success: false, balance: current, message: "Invalid point amount." };
    }
    if (current < cost) {
      showToast("Not enough Velvet Points to redeem.", "error");
      return {
        success: false,
        balance: current,
        message: "Insufficient Velvet Points.",
      };
    }

    const updated = updateAccount({ velvetPoints: current - cost });
    showToast("Redeemed " + cost + " Velvet Points.", "success");
    return {
      success: true,
      balance: updated.velvetPoints,
      message: "Points redeemed.",
    };
  }

  function setSubscriptionTier(tierName) {
    const tier = String(tierName || "None").trim() || "None";
    const updated = updateAccount({ subscriptionTier: tier });
    showToast("Subscription updated to " + tier + ".", "success");
    return updated;
  }

  function getOrderHistory() {
    const orders = readStorage(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(orders) ? orders : [];
  }

  function placeOrder(customerDetails) {
    const cart = getCart();
    if (cart.length === 0) {
      showToast("Your bag is empty.", "error");
      return null;
    }

    const totals = getCartTotals();
    const pointsEarned = Math.floor(totals.total / PKR_PER_POINT);
    const order = {
      id: "TVC-" + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      items: clone(cart),
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      pointsEarned: pointsEarned,
      status: "Confirmed",
      customer: customerDetails || {},
    };

    const history = getOrderHistory();
    history.unshift(order);
    writeStorage(STORAGE_KEYS.ORDERS, history);

    if (pointsEarned > 0) {
      updateAccount({
        velvetPoints: getAccount().velvetPoints + pointsEarned,
      });
    }

    clearCart();
    showToast(
      "Order " + order.id + " placed! Earned " + pointsEarned + " Velvet Points.",
      "success"
    );
    dispatchStateEvent("velvet:order-placed", order);
    return order;
  }

  function updatePointsBadge() {
    const points = getVelvetPoints();
    const els = document.querySelectorAll(
      "[data-points-count], #velvet-points, .points-badge"
    );
    els.forEach(function (el) {
      el.textContent = String(points);
    });
  }

  /* ------------------------------------------------------------------------
     Shared UI Helpers (Active Nav, Mobile Toggle, Toast Notifications)
     ------------------------------------------------------------------------ */
  function normalizePath(href) {
    try {
      const url = new URL(href, window.location.origin);
      let path = url.pathname.replace(/\/+$/, "");
      if (!path || path === "/") return "index.html";
      const parts = path.split("/");
      return parts[parts.length - 1] || "index.html";
    } catch (err) {
      return String(href || "");
    }
  }

  function highlightActiveNav() {
    const currentFile = normalizePath(window.location.href);
    const links = document.querySelectorAll("header nav a, .site-nav a");

    links.forEach(function (link) {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      const linkFile = normalizePath(link.href);
      const isMatch = linkFile === currentFile;

      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function initMobileMenu() {
    const toggle = document.querySelector(".nav-toggle, [data-nav-toggle]");
    const nav = document.querySelector(".site-nav, header nav");
    if (!toggle || !nav) return;

    nav.classList.add("has-nav-toggle");
    ensureToastStyles();
    toggle.setAttribute("aria-expanded", "false");

    toggle.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  function ensureToastStyles() {
    if (document.getElementById("velvet-toast-styles")) return;
    const style = document.createElement("style");
    style.id = "velvet-toast-styles";
    style.textContent = [
      ".velvet-toast-container{position:fixed;right:1.25rem;bottom:1.25rem;z-index:9999;display:flex;flex-direction:column;gap:.55rem;max-width:340px;pointer-events:none;}",
      ".velvet-toast{pointer-events:auto;background:#2c1e16;color:#faf6f0;border:1px solid #c69c6d;border-left:4px solid #c69c6d;border-radius:8px;padding:.75rem 1rem;font-size:.9rem;line-height:1.4;box-shadow:0 8px 24px rgba(44,30,22,.22);opacity:0;transform:translateY(10px);transition:opacity .2s ease,transform .2s ease;}",
      ".velvet-toast.is-visible{opacity:1;transform:translateY(0);}",
      ".velvet-toast--success{border-left-color:#c69c6d;}",
      ".velvet-toast--error{border-left-color:#d96b52;}",
      "@media (max-width:768px){.has-nav-toggle:not(.is-open){display:none;}.nav-toggle{display:inline-flex;align-items:center;gap:.35rem;}}"
    ].join("");
    document.head.appendChild(style);
  }

  function showToast(message, type, duration) {
    if (!document.body) return;
    ensureToastStyles();

    let container = document.getElementById("velvet-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "velvet-toast-container";
      container.className = "velvet-toast-container";
      container.setAttribute("aria-live", "polite");
      container.setAttribute("aria-atomic", "true");
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    const variant = type === "error" ? "velvet-toast--error" : "velvet-toast--success";
    toast.className = "velvet-toast " + variant;
    toast.setAttribute("role", "status");
    toast.textContent = String(message || "");
    container.appendChild(toast);

    window.requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });

    const timeout = typeof duration === "number" ? duration : 3000;
    window.setTimeout(function () {
      toast.classList.remove("is-visible");
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, timeout);
  }

  function dispatchStateEvent(name, detail) {
    try {
      document.dispatchEvent(new CustomEvent(name, { detail: detail }));
    } catch (err) {
      // Ignore if CustomEvent is unsupported
    }
  }

  /* ------------------------------------------------------------------------
     Shared Prototype Header & Footer
     ------------------------------------------------------------------------ */
  function isInPagesDirectory() {
    const path = String(window.location.pathname || "").replace(/\\/g, "/");
    return path.indexOf("/pages/") !== -1;
  }

  function resolvePageHref(fileName) {
    if (fileName === "index.html") {
      return isInPagesDirectory() ? "../index.html" : "index.html";
    }
    return isInPagesDirectory() ? fileName : "pages/" + fileName;
  }

  function renderSharedHeader() {
    if (!document.body) return;

    let header = document.querySelector("header.site-header, body > header");
    if (!header) {
      header = document.createElement("header");
      document.body.insertBefore(header, document.body.firstChild);
    }

    header.className = "site-header vc-header";

    const navItems = [
      { label: "Home", href: resolvePageHref("index.html") },
      { label: "Our Story", href: resolvePageHref("our-story.html") },
      { label: "Gallery", href: resolvePageHref("gallery.html") },
      { label: "Menu", href: resolvePageHref("menu.html") },
      { label: "Rewards", href: resolvePageHref("subscription.html"), isRewards: true },
      { label: "Reserve", href: resolvePageHref("reserve.html") },
      { label: "Contact", href: resolvePageHref("contact.html") },
    ];

    const navLinksHtml = navItems
      .map(function (item) {
        if (item.isRewards) {
          return (
            '<li><a href="' +
            item.href +
            '">' +
            item.label +
            ' <span class="points-badge vc-points-badge" data-points-count aria-label="Velvet Points">0</span></a></li>'
          );
        }
        return '<li><a href="' + item.href + '">' + item.label + "</a></li>";
      })
      .join("");

    header.innerHTML = [
      '<div class="container vc-header-inner">',
      '  <a class="brand vc-brand" href="' + resolvePageHref("index.html") + '">',
      '    <svg class="vc-logo" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" focusable="false">',
      '      <path d="M20 14.5C20 14.5 15.2 11.4 15.2 8.4C15.2 6.7 16.6 5.5 18.2 5.5C19.2 5.5 19.8 6.1 20 6.5C20.2 6.1 20.8 5.5 21.8 5.5C23.4 5.5 24.8 6.7 24.8 8.4C24.8 11.4 20 14.5 20 14.5Z" fill="var(--vc-gold, #c9a24e)"/>',
      '      <path d="M9.5 15.5C11 24.5 15 31 20 34.5C16.5 28.5 14.2 22.5 13.5 16.5" fill="none" stroke="var(--vc-cream-text, #f3e7cf)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
      '      <path d="M30.5 15.5C29 24.5 25 31 20 34.5C23.5 28.5 25.8 22.5 26.5 16.5" fill="none" stroke="var(--vc-gold, #c9a24e)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
      '      <path d="M8.8 17.5C6.8 17.5 6.8 21.2 9.2 21.2" fill="none" stroke="var(--vc-cream-text, #f3e7cf)" stroke-width="1.6" stroke-linecap="round"/>',
      '      <path d="M31.2 17.5C33.2 17.5 33.2 21.2 30.8 21.2" fill="none" stroke="var(--vc-gold, #c9a24e)" stroke-width="1.6" stroke-linecap="round"/>',
      "    </svg>",
      '    <span class="vc-wordmark">THE VELVET CUP</span>',
      "  </a>",
      '  <button type="button" class="nav-toggle vc-hamburger" data-nav-toggle aria-expanded="false" aria-controls="primary-navigation" aria-label="Toggle navigation menu">',
      '    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">',
      '      <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      "    </svg>",
      "  </button>",
      '  <nav id="primary-navigation" class="site-nav vc-nav" aria-label="Primary Navigation">',
      "    <ul>" + navLinksHtml + "</ul>",
      "  </nav>",
      '  <div class="vc-header-actions">',
      '    <a class="vc-bag-link" href="' + resolvePageHref("order.html") + '" aria-label="Order bag">',
      '      <svg class="vc-bag-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">',
      '        <path d="M6 8h12l1 12H5L6 8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      '        <path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      "      </svg>",
      '      <span class="cart-badge vc-cart-count" data-cart-count>0</span>',
      "    </a>",
      '    <a class="btn btn-gold vc-join-btn" href="' + resolvePageHref("subscription.html") + '">Join Club</a>',
      "  </div>",
      "</div>",
    ].join("\n");
  }

  function renderSharedFooter() {
    if (!document.body) return;

    let footer = document.querySelector("footer.site-footer, body > footer");
    if (!footer) {
      footer = document.createElement("footer");
      document.body.appendChild(footer);
    }

    footer.className = "site-footer vc-footer";

    footer.innerHTML = [
      '<div class="container vc-footer-inner">',
      '  <div class="vc-footer-col">',
      "    <h3>Quick Links</h3>",
      '    <ul class="footer-links vc-quick-links">',
      '      <li><a href="' + resolvePageHref("index.html") + '">Home</a></li>',
      '      <li><a href="' + resolvePageHref("subscription.html") + '">Rewards</a></li>',
      '      <li><a href="' + resolvePageHref("gallery.html") + '">Gallery</a></li>',
      '      <li><a href="' + resolvePageHref("contact.html") + '">Contact</a></li>',
      "    </ul>",
      "  </div>",
      '  <div class="vc-footer-col">',
      "    <h3>Islamabad</h3>",
      '    <p class="vc-location-line">',
      '      <svg class="vc-pin-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">',
      '        <path d="M12 21s-6-5.5-6-10.5a6 6 0 1 1 12 0C18 15.5 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      '        <circle cx="12" cy="10.5" r="2.2" fill="currentColor"/>',
      "      </svg>",
      "      <span>F-7 Markaz, Islamabad</span>",
      "    </p>",
      "  </div>",
      '  <div class="vc-footer-meta">',
      '    <p class="vc-ai-note">Images generated with AI</p>',
      "  </div>",
      "</div>",
    ].join("\n");
  }
  }

  /* ------------------------------------------------------------------------
     Initialization & Public API
     ------------------------------------------------------------------------ */
  function init() {
    renderSharedHeader();
    renderSharedFooter();
    highlightActiveNav();
    initMobileMenu();
    updateCartBadge();
    updatePointsBadge();
  }

  const VelvetApp = {
    STORAGE_KEYS: STORAGE_KEYS,
    DEFAULT_TAX_RATE: DEFAULT_TAX_RATE,
    // Cart
    getCart: getCart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQuantity: updateQuantity,
    clearCart: clearCart,
    getCartTotals: getCartTotals,
    updateCartBadge: updateCartBadge,
    // Loyalty & Account
    getAccount: getAccount,
    updateAccount: updateAccount,
    getVelvetPoints: getVelvetPoints,
    addVelvetPoints: addVelvetPoints,
    redeemVelvetPoints: redeemVelvetPoints,
    setSubscriptionTier: setSubscriptionTier,
    getOrderHistory: getOrderHistory,
    placeOrder: placeOrder,
    updatePointsBadge: updatePointsBadge,
    // UI Helpers
    formatPKR: formatPKR,
    renderSharedHeader: renderSharedHeader,
    renderSharedFooter: renderSharedFooter,
    highlightActiveNav: highlightActiveNav,
    initMobileMenu: initMobileMenu,
    showToast: showToast,
    init: init,
  };

  window.VelvetApp = VelvetApp;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
