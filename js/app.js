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
      return (
        entry.key === key ||
        (entry.id &&
          item.id &&
          entry.id === item.id &&
          !item.size &&
          !item.milk &&
          !entry.size &&
          !entry.milk)
      );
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
    const links = document.querySelectorAll("header nav a, .site-nav a, #vc-nav-drawer a");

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
    const nav = document.querySelector(".site-nav");
    if (!toggle || !nav) return;

    nav.classList.add("has-nav-toggle");
    ensureToastStyles();
    toggle.setAttribute("aria-expanded", "false");

    if (toggle.dataset.vcMobileBound !== "true") {
      toggle.dataset.vcMobileBound = "true";
      toggle.addEventListener("click", function () {
        const isOpen = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    if (!document.documentElement.dataset.vcMobileEscBound) {
      document.documentElement.dataset.vcMobileEscBound = "true";
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.focus();
        }
      });
    }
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
    return /(?:^|\/)pages(?:\/|$)/i.test(path);
  }

  function resolvePageHref(fileName) {
    if (fileName === "index.html") {
      return isInPagesDirectory() ? "../index.html" : "index.html";
    }
    return isInPagesDirectory() ? fileName : "pages/" + fileName;
  }

  /* ------------------------------------------------------------------------
     Global Navigation Drawer (Hamburger -> full-page link list)
     ------------------------------------------------------------------------ */
  var DRAWER_LINKS = [
    { label: "Home Page",                 file: "index.html"          },
    { label: "Full Menu",                 file: "menu.html"           },
    { label: "Drink Customizer",          file: "customizer.html"     },
    { label: "Order Bag",                 file: "bag.html", isBag: true },
    { label: "Gallery & Ambience",        file: "gallery.html"        },
    { label: "Our Story",                 file: "story.html"          },
    { label: "Customer Reviews",          file: "reviews.html"        },
    { label: "Location & Opening Hours",  file: "location.html"       },
    { label: "Contact Us & FAQ's",        file: "contact-faq.html"    },
    { label: "Velvet Subscription",       file: "subscription.html"   },
    { label: "Table & Event Reservation", file: "reserve.html"        },
    { label: "Manage Account",            file: "account.html"        },
    { label: "Pickup & Order Track",      file: "order-tracking.html" },
    { label: "Loyalty Reward Hub",        file: "reward-hub.html"     },
    { label: "Redeem Perks",              file: "redeem-perks.html"   },
  ];

  function ensureDrawerStyles() {
    if (document.getElementById("vc-drawer-styles")) return;
    var s = document.createElement("style");
    s.id = "vc-drawer-styles";
    s.textContent = [
      /* Logo size lock */
      "header img.brand-mark,header .brand img,.site-header img.brand-mark,.site-header .brand img{width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;max-width:38px!important;max-height:38px!important;flex:0 0 38px!important;border-radius:50%!important;object-fit:cover!important}",
      /* Hamburger button */
      ".vc-hamburger{display:inline-flex!important;visibility:visible!important;opacity:1!important;flex-direction:column;justify-content:center;align-items:center;gap:4.5px;width:36px;height:36px;padding:6px;border:1.5px solid rgba(198,156,109,.55);border-radius:6px;background:transparent;cursor:pointer;flex-shrink:0;z-index:210;transition:border-color .25s ease,background-color .25s ease}",
      ".vc-hamburger:hover{background-color:rgba(198,156,109,.18);border-color:#c69c6d}",
      ".vc-hamburger span{display:block;width:20px;height:2px;background-color:#faf6f0;border-radius:1px;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .2s ease;transform-origin:center}",
      ".vc-hamburger.is-open span:nth-child(1){transform:translateY(6.5px) rotate(45deg)}",
      ".vc-hamburger.is-open span:nth-child(2){opacity:0;transform:scaleX(0)}",
      ".vc-hamburger.is-open span:nth-child(3){transform:translateY(-6.5px) rotate(-45deg)}",
      ".vc-hamburger.is-open{border-color:#c69c6d;background-color:rgba(198,156,109,.12)}",
      /* Backdrop */
      ".vc-drawer-backdrop{position:fixed;inset:0;z-index:199;background:rgba(26,18,14,.55);opacity:0;pointer-events:none;transition:opacity .3s ease}",
      ".vc-drawer-backdrop.is-visible{opacity:1;pointer-events:auto}",
      /* Drawer panel */
      "#vc-nav-drawer{position:fixed;top:0;left:0;bottom:0;width:300px;max-width:85vw;background:linear-gradient(180deg,#231710 0%,#1a0f0a 100%);z-index:200;transform:translateX(-100%);transition:transform .35s cubic-bezier(.22,1,.36,1);overflow-y:auto;padding:1.5rem 0;box-shadow:4px 0 24px rgba(0,0,0,.35)}",
      "#vc-nav-drawer.is-open{transform:translateX(0)}",
      /* Drawer header */
      ".vc-drawer-header{display:flex;align-items:center;gap:.7rem;padding:0 1.25rem 1.25rem;border-bottom:1px solid rgba(198,156,109,.18);margin-bottom:.75rem}",
      ".vc-drawer-header img{width:36px;height:36px;border-radius:50%;object-fit:cover}",
      ".vc-drawer-header span{font-family:'Playfair Display',serif;font-weight:700;font-size:1.05rem;color:#f7f2eb}",
      /* Drawer links */
      ".vc-drawer-link{display:flex;align-items:center;padding:.65rem 1.5rem;color:#d4c4b5;font-family:'Plus Jakarta Sans',sans-serif;font-size:.92rem;text-decoration:none;border-left:3px solid transparent;transition:background .2s ease,border-color .2s ease,color .2s ease}",
      ".vc-drawer-link:hover,.vc-drawer-link:focus{background:rgba(198,156,109,.1);color:#f7f2eb;border-left-color:#c89d66}",
      ".vc-drawer-link.is-active{color:#c89d66;border-left-color:#c89d66;font-weight:600;background:rgba(198,156,109,.08)}",
      ".vc-drawer-divider{height:1px;background:rgba(198,156,109,.15);margin:.5rem 1.25rem}",
      /* Bag header link */
      ".vc-header-bag{display:inline-flex;align-items:center;gap:.35rem;color:#f7f2eb;text-decoration:none;margin-left:auto;padding:.35rem .55rem;border-radius:6px;transition:background .2s ease}",
      ".vc-header-bag:hover{background:rgba(198,156,109,.15)}",
      ".vc-bag-pill{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;background:#c69c6d;color:#231710;font-size:.7rem;font-weight:700;border-radius:999px;padding:0 4px}",
      /* Brand link in header */
      "header .brand,.site-header .brand{display:inline-flex;align-items:center;gap:.6rem;text-decoration:none;color:#f7f2eb}",
      "header .brand span,.site-header .brand span{font-family:'Playfair Display',serif;font-size:1.05rem;font-weight:700;line-height:1.15}",
      ".brand-tagline{display:block;font-family:'Plus Jakarta Sans',sans-serif;font-size:.65rem;font-weight:600;color:#c89d66;text-transform:uppercase;letter-spacing:.08em}",
      /* Reduced motion */
      "@media(prefers-reduced-motion:reduce){.vc-hamburger span,.vc-drawer-backdrop,#vc-nav-drawer,.vc-drawer-link{transition:none!important}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------------------
     initGlobalDrawer — creates and wires up the slide-in drawer on every page
     ------------------------------------------------------------------------ */
  function initGlobalDrawer() {
    ensureDrawerStyles();

    var hamburger = document.querySelector(".vc-hamburger");
    if (!hamburger) return; /* page has no hamburger — skip */

    /* Build drawer if not already present */
    var drawer = document.getElementById("vc-nav-drawer");
    if (!drawer) {
      /* Backdrop */
      var backdrop = document.createElement("div");
      backdrop.className = "vc-drawer-backdrop";
      backdrop.id = "vc-drawer-backdrop";
      document.body.appendChild(backdrop);

      /* Drawer panel */
      drawer = document.createElement("nav");
      drawer.id = "vc-nav-drawer";
      drawer.setAttribute("aria-label", "Site navigation");

      /* Drawer header */
      var dHeader = document.createElement("div");
      dHeader.className = "vc-drawer-header";
      var imgPath = isInPagesDirectory() ? "../images/logo.jpg" : "images/logo.jpg";
      dHeader.innerHTML = '<img src="' + imgPath + '" alt="The Velvet Cup logo"><span>The Velvet Cup</span>';
      drawer.appendChild(dHeader);

      /* Links */
      var currentFile = normalizePath(window.location.href);
      DRAWER_LINKS.forEach(function (link, idx) {
        if (idx === 4 || idx === 7 || idx === 10) {
          var divider = document.createElement("div");
          divider.className = "vc-drawer-divider";
          drawer.appendChild(divider);
        }
        var a = document.createElement("a");
        a.href = resolvePageHref(link.file);
        a.className = "vc-drawer-link";
        a.textContent = link.label;

        var linkFile = normalizePath(a.href);
        if (linkFile === currentFile) {
          a.classList.add("is-active");
          a.setAttribute("aria-current", "page");
        }
        drawer.appendChild(a);
      });

      document.body.appendChild(drawer);
    }

    /* Retrieve elements */
    var theDrawer = document.getElementById("vc-nav-drawer");
    var theBackdrop = document.getElementById("vc-drawer-backdrop");

    function openDrawer() {
      theDrawer.classList.add("is-open");
      if (theBackdrop) theBackdrop.classList.add("is-visible");
      hamburger.classList.add("is-open");
      hamburger.setAttribute("aria-expanded", "true");
    }

    function closeDrawer() {
      theDrawer.classList.remove("is-open");
      if (theBackdrop) theBackdrop.classList.remove("is-visible");
      hamburger.classList.remove("is-open");
      hamburger.setAttribute("aria-expanded", "false");
    }

    function toggleDrawer() {
      if (theDrawer.classList.contains("is-open")) {
        closeDrawer();
      } else {
        openDrawer();
      }
    }

    /* Event listeners (guard against double-binding) */
    if (!hamburger.dataset.vcDrawerBound) {
      hamburger.dataset.vcDrawerBound = "true";

      hamburger.addEventListener("click", function (e) {
        e.stopPropagation();
        toggleDrawer();
      });

      if (theBackdrop) {
        theBackdrop.addEventListener("click", closeDrawer);
      }

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && theDrawer.classList.contains("is-open")) {
          closeDrawer();
          hamburger.focus();
        }
      });

      /* Close on link click */
      theDrawer.addEventListener("click", function (e) {
        if (e.target.closest(".vc-drawer-link")) {
          closeDrawer();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Public API — exposed as window.VelvetApp
     ------------------------------------------------------------------------ */
  window.VelvetApp = {
    /* Cart */
    getCart: getCart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQuantity: updateQuantity,
    clearCart: clearCart,
    getCartTotals: getCartTotals,
    updateCartBadge: updateCartBadge,
    /* Account & Loyalty */
    getAccount: getAccount,
    updateAccount: updateAccount,
    getVelvetPoints: getVelvetPoints,
    addVelvetPoints: addVelvetPoints,
    redeemVelvetPoints: redeemVelvetPoints,
    setSubscriptionTier: setSubscriptionTier,
    /* Orders */
    getOrderHistory: getOrderHistory,
    placeOrder: placeOrder,
    /* UI */
    showToast: showToast,
    formatPKR: formatPKR,
    updatePointsBadge: updatePointsBadge,
    highlightActiveNav: highlightActiveNav,
  };

  /* ------------------------------------------------------------------------
     Boot on DOMContentLoaded
     ------------------------------------------------------------------------ */
  function boot() {
    initGlobalDrawer();
    highlightActiveNav();
    updateCartBadge();
    updatePointsBadge();
    initMobileMenu();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})(window, document);
