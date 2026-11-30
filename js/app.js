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
     Shared Path Helpers
     ------------------------------------------------------------------------ */
  function isInPagesDirectory() {
    var path = String(window.location.pathname || "").replace(/\\/g, "/");
    return path.indexOf("/pages/") !== -1;
  }

  function resolvePageHref(fileName) {
    if (fileName === "index.html") {
      return isInPagesDirectory() ? "../index.html" : "index.html";
    }
    return isInPagesDirectory() ? fileName : "pages/" + fileName;
  }

  /* ------------------------------------------------------------------------
     Global Navigation Drawer (Hamburger ☰ → full-page link list)
     Works on EVERY page automatically — no HTML edits needed.
     ------------------------------------------------------------------------ */

  /** All 15 site pages in display order */
  var DRAWER_LINKS = [
    { label: "Home Page",                file: "index.html"         },
    { label: "Full Menu",                file: "menu.html"          },
    { label: "Drink Customizer",         file: "customizer.html"    },
    { label: "Order Bag",                file: "bag.html",   isBag: true },
    { label: "Gallery & Ambience",       file: "gallery.html"       },
    { label: "Our Story",               file: "story.html"         },
    { label: "Customer Reviews",         file: "reviews.html"       },
    { label: "Location & Opening Hours", file: "location.html"      },
    { label: "Contact Us & FAQ's",       file: "contact-faq.html"   },
    { label: "Velvet Subscription",      file: "subscription.html"  },
    { label: "Table & Event Reservation",file: "reserve.html"       },
    { label: "Manage Account",           file: "account.html"       },
    { label: "Pickup & Order Track",     file: "order-tracking.html"},
    { label: "Loyalty Reward Hub",       file: "reward-hub.html"    },
    { label: "Redeem Perks",             file: "redeem-perks.html"  },
  ];

  function ensureDrawerStyles() {
    if (document.getElementById("vc-drawer-styles")) return;
    var s = document.createElement("style");
    s.id = "vc-drawer-styles";
    s.textContent = [
      /* Hamburger button */
      ".vc-hamburger{display:inline-flex!important;visibility:visible!important;opacity:1!important;flex-direction:column;justify-content:center;align-items:center;gap:4.5px;width:36px;height:36px;padding:6px;border:1.5px solid rgba(198,156,109,.55);border-radius:6px;background:transparent;cursor:pointer;flex-shrink:0;z-index:210;transition:border-color .25s ease,background-color .25s ease}",
      ".vc-hamburger:hover{background-color:rgba(198,156,109,.18);border-color:#c69c6d}",
      ".vc-hamburger span{display:block;width:20px;height:2px;background-color:#faf6f0;border-radius:1px;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .2s ease;transform-origin:center}",
      ".vc-hamburger.is-open span:nth-child(1){transform:translateY(6.5px) rotate(45deg)}",
      ".vc-hamburger.is-open span:nth-child(2){opacity:0;transform:scaleX(0)}",
      ".vc-hamburger.is-open span:nth-child(3){transform:translateY(-6.5px) rotate(-45deg)}",
      ".vc-hamburger.is-open{border-color:#c69c6d;background-color:rgba(198,156,109,.12)}",
      /* Backdrop */
      ".vc-drawer-backdrop{position:fixed;inset:0;z-index:199;background:rgba(26,18,14,.55);opacity:0;pointer-events:none;transition:opacity .35s ease}",
      ".vc-drawer-backdrop.is-open{opacity:1;pointer-events:auto}",
      /* Drawer panel */
      ".vc-drawer{position:fixed;top:0;left:0;width:min(320px,85vw);height:100vh;height:100dvh;z-index:200;background:linear-gradient(180deg,#231710 0%,#2c1e16 100%);border-right:2px solid #c69c6d;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:2px;padding:5rem 0 2rem;transform:translateX(-101%);transition:transform .38s cubic-bezier(.22,1,.36,1);box-shadow:8px 0 32px rgba(26,18,14,.4)}",
      ".vc-drawer.is-open{transform:translateX(0)}",
      /* Links */
      ".vc-drawer-link{display:flex;align-items:center;justify-content:space-between;padding:.72rem 1.6rem;color:rgba(250,246,240,.88);font-size:.95rem;font-weight:500;text-decoration:none;border-left:3px solid transparent;transition:background-color .2s ease,color .2s ease,border-color .2s ease,padding-left .2s ease}",
      ".vc-drawer-link:hover{background-color:rgba(198,156,109,.14);color:#faf6f0;border-left-color:rgba(198,156,109,.5);padding-left:1.85rem}",
      ".vc-drawer-link.is-active{background-color:rgba(198,156,109,.22);color:#c69c6d;font-weight:700;border-left-color:#c69c6d}",
      /* Badges */
      ".vc-drawer-badge{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background-color:#c69c6d;color:#231710;font-size:.72rem;font-weight:700;line-height:1}",
      ".vc-header-bag{position:relative;display:inline-flex;align-items:center;justify-content:center;margin-left:auto;color:#faf6f0;transition:color .2s ease,transform .2s ease;flex-shrink:0}",
      ".vc-header-bag:hover{color:#c69c6d;transform:scale(1.08)}",
      ".vc-bag-icon{display:inline-block;vertical-align:middle}",
      ".vc-bag-pill{position:absolute;top:-6px;right:-8px;display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background-color:#c69c6d;color:#231710;font-size:.68rem;font-weight:700;line-height:1;box-shadow:0 1px 4px rgba(0,0,0,.25)}",
      /* Staggered link animation */
      ".vc-drawer.is-open .vc-drawer-link{animation:vcDLI .35s cubic-bezier(.22,1,.36,1) both}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(1){animation-delay:.04s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(2){animation-delay:.07s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(3){animation-delay:.10s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(4){animation-delay:.13s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(5){animation-delay:.16s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(6){animation-delay:.19s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(7){animation-delay:.22s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(8){animation-delay:.25s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(9){animation-delay:.28s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(10){animation-delay:.31s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(11){animation-delay:.34s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(12){animation-delay:.37s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(13){animation-delay:.40s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(14){animation-delay:.43s}",
      ".vc-drawer.is-open .vc-drawer-link:nth-child(15){animation-delay:.46s}",
      "@keyframes vcDLI{from{opacity:0;transform:translateX(-16px)}to{opacity:1;transform:translateX(0)}}",
      /* Reduced motion */
      "@media(prefers-reduced-motion:reduce){.vc-drawer,.vc-drawer-backdrop{transition-duration:.01ms!important}.vc-drawer.is-open .vc-drawer-link{animation:none!important;opacity:1;transform:none}}"
    ].join("");
    document.head.appendChild(s);
  }

  function initGlobalDrawer() {
    if (!document.body) return;

    /* ---- 0. Inject drawer CSS (works even without style.css) ---- */
    ensureDrawerStyles();

    /* ---- 1. Find or create <header> ---- */
    var header = document.querySelector("header.site-header, body > header");
    if (!header) {
      header = document.createElement("header");
      header.className = "site-header";
      document.body.insertBefore(header, document.body.firstChild);
    }

    /* ---- 2. Find or create .header-inner ---- */
    var inner = header.querySelector(".header-inner");
    if (!inner) {
      inner = document.createElement("div");
      inner.className = "header-inner";
      /* Migrate existing header children into the wrapper */
      while (header.firstChild) inner.appendChild(header.firstChild);
      header.appendChild(inner);
    }

    /* ---- 3. Inject ☰ button if missing ---- */
    var hamburger = inner.querySelector(".vc-hamburger");
    if (!hamburger) {
      hamburger = document.createElement("button");
      hamburger.type = "button";
      hamburger.className = "vc-hamburger";
      hamburger.setAttribute("aria-label", "Open navigation menu");
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.setAttribute("aria-controls", "vc-nav-drawer");
      hamburger.innerHTML = "<span></span><span></span><span></span>";
      inner.insertBefore(hamburger, inner.firstChild);
    }

    /* ---- 4. Inject bag badge if missing ---- */
    if (!inner.querySelector(".vc-header-bag")) {
      var bagLink = document.createElement("a");
      bagLink.className = "vc-header-bag";
      bagLink.href = resolvePageHref("bag.html");
      bagLink.setAttribute("aria-label", "Order Bag");
      bagLink.innerHTML =
        '<svg class="vc-bag-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>' +
        '<line x1="3" y1="6" x2="21" y2="6"></line>' +
        '<path d="M16 10a4 4 0 0 1-8 0"></path>' +
        '</svg>' +
        '<span class="vc-bag-pill" data-cart-count>0</span>';
      inner.appendChild(bagLink);
    }

    /* ---- 5. Build drawer panel ---- */
    var existing = document.getElementById("vc-nav-drawer");
    if (existing) existing.parentNode.removeChild(existing);

    var drawer = document.createElement("nav");
    drawer.id = "vc-nav-drawer";
    drawer.className = "vc-drawer";
    drawer.setAttribute("aria-label", "Site Navigation");

    var currentFile = normalizePath(window.location.href);
    var linksHtml = "";
    DRAWER_LINKS.forEach(function (item) {
      var href = resolvePageHref(item.file);
      var isActive = normalizePath(href) === currentFile;
      var cls = "vc-drawer-link" + (isActive ? " is-active" : "");
      var badge = item.isBag
        ? ' <span class="vc-drawer-badge" data-cart-count>0</span>'
        : "";
      linksHtml += '<a class="' + cls + '" href="' + href + '">' + item.label + badge + "</a>";
    });
    drawer.innerHTML = linksHtml;

    /* ---- 6. Build backdrop ---- */
    var backdrop = document.createElement("div");
    backdrop.className = "vc-drawer-backdrop";

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    /* ---- 7. Toggle logic ---- */
    var isOpen = false;

    function openDrawer() {
      isOpen = true;
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      hamburger.classList.add("is-open");
      hamburger.setAttribute("aria-expanded", "true");
    }

    function closeDrawer() {
      isOpen = false;
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      hamburger.classList.remove("is-open");
      hamburger.setAttribute("aria-expanded", "false");
    }

    hamburger.addEventListener("click", function (e) {
      e.stopPropagation();
      if (isOpen) closeDrawer(); else openDrawer();
    });

    backdrop.addEventListener("click", closeDrawer);

    drawer.addEventListener("click", function (e) {
      if (e.target.closest(".vc-drawer-link")) closeDrawer();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) {
        closeDrawer();
        hamburger.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Initialization & Public API
     ------------------------------------------------------------------------ */
  function init() {
    initGlobalDrawer();
    highlightActiveNav();
    initMobileMenu();
    updateCartBadge();
    updatePointsBadge();
  }

  var VelvetApp = {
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
    initGlobalDrawer: initGlobalDrawer,
    highlightActiveNav: highlightActiveNav,
    initMobileMenu: initMobileMenu,
    showToast: showToast,
    init: init,
    // Path helpers
    isInPagesDirectory: isInPagesDirectory,
    resolvePageHref: resolvePageHref,
  };

  window.VelvetApp = VelvetApp;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
