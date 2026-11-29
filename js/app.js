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
     Global Right-Aligned Brand + 3-Line Hamburger Drawer (All 9 Pages)
     ------------------------------------------------------------------------ */
  function initGlobalDrawer() {
    if (!document.body) return;

    if (!document.getElementById("velvet-drawer-styles")) {
      const style = document.createElement("style");
      style.id = "velvet-drawer-styles";
      style.textContent = [
        "header .header-inner, header > .container, nav.navbar > .container { display: flex !important; flex-direction: row !important; align-items: center !important; justify-content: flex-start !important; gap: 0.85rem !important; }",
        "header .site-nav, header nav:not(.vc-drawer), nav.navbar .navbar-collapse, nav.navbar .navbar-toggler, .nav-toggle { display: none !important; }",
        "header .brand, nav.navbar .brand { display: inline-flex !important; align-items: center !important; gap: 0.65rem !important; color: #faf6f0 !important; font-family: Georgia, 'Times New Roman', serif !important; font-size: 1.35rem !important; font-weight: 700 !important; letter-spacing: 0.02em !important; text-decoration: none !important; white-space: nowrap !important; line-height: 1.2 !important; }",
        "header .brand:hover, nav.navbar .brand:hover { color: #c69c6d !important; }",
        "header .brand-mark, nav.navbar .brand-mark { width: 34px !important; height: 34px !important; border-radius: 50% !important; object-fit: cover !important; border: 1.5px solid #c69c6d !important; flex-shrink: 0 !important; }",
        "header .brand-tagline, nav.navbar .brand-tagline { display: block !important; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif !important; font-size: 0.7rem !important; font-weight: 500 !important; letter-spacing: 0.1em !important; text-transform: uppercase !important; color: #c69c6d !important; }",
        ".vc-hamburger { display: inline-flex !important; flex-direction: column !important; justify-content: center !important; align-items: stretch !important; gap: 5px !important; width: 42px !important; height: 42px !important; padding: 9px !important; border-radius: 8px !important; border: 1px solid rgba(198,156,109,0.55) !important; background: #231710 !important; cursor: pointer !important; flex-shrink: 0 !important; visibility: visible !important; opacity: 1 !important; }",
        ".vc-hamburger:hover { border-color: #c69c6d !important; background: #2c1e16 !important; }",
        ".vc-hamburger span { display: block !important; width: 100% !important; height: 2px !important; background: #faf6f0 !important; border-radius: 2px !important; }",
        ".vc-drawer-backdrop { position: fixed; inset: 0; background: rgba(26,18,14,0.62); z-index: 9990; opacity: 0; pointer-events: none; transition: opacity 0.22s ease; }",
        ".vc-drawer-backdrop.is-open { opacity: 1; pointer-events: auto; }",
        ".vc-drawer { position: fixed; top: 0; left: 0; bottom: 0; width: min(300px, 84vw); background: #1a120e; color: #faf6f0; border-right: 2px solid #c69c6d; z-index: 9995; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; transform: translateX(-100%); transition: transform 0.26s cubic-bezier(0.22,1,0.36,1); overflow-y: auto; }",
        ".vc-drawer.is-open { transform: translateX(0); }",
        ".vc-drawer-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 0.85rem; margin-bottom: 0.4rem; border-bottom: 1px solid rgba(198,156,109,0.28); }",
        ".vc-drawer-title { font-family: Georgia, serif; font-size: 1.1rem; font-weight: 700; color: #c69c6d; }",
        ".vc-drawer-close { background: transparent; border: 1px solid rgba(198,156,109,0.45); color: #faf6f0; width: 32px; height: 32px; border-radius: 6px; font-size: 1.1rem; cursor: pointer; }",
        ".vc-drawer-link { display: flex; align-items: center; justify-content: space-between; padding: 0.62rem 0.85rem; border-radius: 8px; color: rgba(250,246,240,0.9); text-decoration: none; font-size: 0.94rem; font-weight: 500; transition: background-color 0.18s ease, color 0.18s ease; }",
        ".vc-drawer-link:hover { background: rgba(198,156,109,0.16); color: #ffffff; }",
        ".vc-drawer-link.is-active { background: #c69c6d; color: #1a120e; font-weight: 700; }",
        ".vc-drawer-badge { background: #6f4e37; color: #faf6f0; padding: 0.12rem 0.5rem; border-radius: 999px; font-size: 0.76rem; font-weight: 700; }",
        ".vc-header-bag { margin-left: auto !important; display: inline-flex !important; align-items: center !important; gap: 0.5rem !important; padding: 0.42rem 0.65rem !important; border-radius: 10px !important; border: 1.5px solid rgba(198,156,109,0.65) !important; background: linear-gradient(135deg, #2a1c14 0%, #1a120e 100%) !important; color: #faf6f0 !important; text-decoration: none !important; box-shadow: 0 4px 12px rgba(0,0,0,0.22) !important; transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease !important; }",
        ".vc-header-bag:hover { transform: translateY(-2px) !important; border-color: #c69c6d !important; box-shadow: 0 6px 16px rgba(198,156,109,0.25) !important; color: #c69c6d !important; }",
        ".vc-bag-icon { width: 18px !important; height: 18px !important; flex-shrink: 0 !important; stroke: #c69c6d !important; }",
        ".vc-bag-pill { min-width: 22px !important; height: 22px !important; padding: 0 6px !important; border-radius: 999px !important; background: #c69c6d !important; color: #1a120e !important; font-size: 0.76rem !important; font-weight: 800 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; line-height: 1 !important; }"
      ].join("");
      document.head.appendChild(style);
    }

    const headerContainer = document.querySelector(
      "header .header-inner, header > .container, nav.navbar > .container"
    );
    const inPages = /\/pages\//i.test(window.location.pathname);
    const rootPrefix = inPages ? "../" : "";
    const pagesPrefix = inPages ? "" : "pages/";

    if (headerContainer) {
      const legacyBrand = headerContainer.querySelector(".navbar-brand:not(.brand)");
      if (legacyBrand) {
        legacyBrand.className = "brand";
        legacyBrand.setAttribute("href", rootPrefix + "index.html");
        legacyBrand.innerHTML =
          '<img class="brand-mark" src="' + rootPrefix + 'images/logo.jpg" alt="The Velvet Cup logo" />' +
          '<span>The Velvet Cup<span class="brand-tagline">Specialty Coffee House</span></span>';
      }

      if (!headerContainer.querySelector(".vc-hamburger")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "vc-hamburger";
        btn.setAttribute("aria-label", "Open navigation menu");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-controls", "vc-nav-drawer");
        btn.innerHTML = "<span></span><span></span><span></span>";
        headerContainer.insertBefore(btn, headerContainer.firstChild);
      }
    }

    if (!document.getElementById("vc-nav-drawer")) {
      const currentFile = normalizePath(window.location.href);

      const links = [
        { label: "Home Page", href: rootPrefix + "index.html" },
        { label: "Full Menu", href: pagesPrefix + "menu.html" },
        { label: "Drink Customizer", href: pagesPrefix + "customizer.html" },
        { label: "Order Bag", href: pagesPrefix + "bag.html", isBag: true },
        { label: "Gallery & Ambience", href: pagesPrefix + "gallery.html" },
        { label: "Our Story Page", href: pagesPrefix + "story.html" },
        { label: "Customer Reviews", href: pagesPrefix + "reviews.html" },
        { label: "Location & Opening Hours", href: pagesPrefix + "location.html" },
        { label: "Contact Us & FAQ's", href: pagesPrefix + "contact-faq.html" },
        { label: "Velvet Subscription", href: "#" },
        { label: "Table & Event Reservation", href: "#" },
        { label: "Manage Account", href: "#" },
        { label: "Pickup & Order Track", href: "#" },
        { label: "Loyalty Reward Hub", href: "#" },
        { label: "Redeem Page", href: "#" },
      ];

      const backdrop = document.createElement("div");
      backdrop.id = "vc-drawer-backdrop";
      backdrop.className = "vc-drawer-backdrop";

      const drawer = document.createElement("aside");
      drawer.id = "vc-nav-drawer";
      drawer.className = "vc-drawer";
      drawer.setAttribute("aria-label", "Site navigation");

      const head = document.createElement("div");
      head.className = "vc-drawer-head";
      head.innerHTML =
        '<span class="vc-drawer-title">The Velvet Cup</span>' +
        '<button type="button" class="vc-drawer-close" aria-label="Close navigation menu">&times;</button>';
      drawer.appendChild(head);

      links.forEach(function (item) {
        const a = document.createElement("a");
        a.className = "vc-drawer-link";
        a.href = item.href;
        const isCurrent = normalizePath(item.href) === currentFile;
        if (isCurrent) {
          a.classList.add("is-active");
          a.setAttribute("aria-current", "page");
        }
        const text = document.createElement("span");
        text.textContent = item.label;
        a.appendChild(text);

        if (item.isBag) {
          const badge = document.createElement("span");
          badge.className = "vc-drawer-badge";
          badge.setAttribute("data-cart-count", "");
          badge.textContent = "0";
          a.appendChild(badge);
        }
        drawer.appendChild(a);
      });

      document.body.appendChild(backdrop);
      document.body.appendChild(drawer);

      const toggleBtn = document.querySelector(".vc-hamburger");
      const closeBtn = drawer.querySelector(".vc-drawer-close");

      function setOpen(open) {
        drawer.classList.toggle("is-open", open);
        backdrop.classList.toggle("is-open", open);
        if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(open));
      }

      if (toggleBtn) {
        toggleBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          setOpen(!drawer.classList.contains("is-open"));
        });
      }

      closeBtn.addEventListener("click", function () {
        setOpen(false);
        if (toggleBtn) toggleBtn.focus();
      });

      backdrop.addEventListener("click", function () {
        setOpen(false);
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          setOpen(false);
          if (toggleBtn) toggleBtn.focus();
        }
      });
    }
  }

  function renderGlobalFooter() {
    const footer = document.querySelector("footer");
    if (!footer) return;

    const inPages = /\/pages\//i.test(window.location.pathname);
    const rootPrefix = inPages ? "../" : "";
    const pagesPrefix = inPages ? "" : "pages/";

    const groups = [
      {
        title: "Explore & Order",
        items: [
          { label: "Home Page", href: rootPrefix + "index.html" },
          { label: "Full Menu", href: pagesPrefix + "menu.html" },
          { label: "Drink Customizer", href: pagesPrefix + "customizer.html" },
          { label: "Order Bag", href: pagesPrefix + "bag.html" },
        ],
      },
      {
        title: "Visit & Stories",
        items: [
          { label: "Gallery & Ambience", href: pagesPrefix + "gallery.html" },
          { label: "Our Story Page", href: pagesPrefix + "story.html" },
          { label: "Customer Reviews", href: pagesPrefix + "reviews.html" },
          { label: "Location & Opening Hours", href: pagesPrefix + "location.html" },
          { label: "Contact Us & FAQ's", href: pagesPrefix + "contact-faq.html" },
        ],
      },
      {
        title: "Membership & Rewards",
        items: [
          { label: "Velvet Subscription", href: "#" },
          { label: "Table & Event Reservation", href: "#" },
          { label: "Manage Account", href: "#" },
          { label: "Pickup & Order Track", href: "#" },
          { label: "Loyalty Reward Hub", href: "#" },
          { label: "Redeem Page", href: "#" },
        ],
      },
    ];

    footer.className = "site-footer";
    footer.style.cssText = "background:#ffffff;border-top:1px solid #e5dacb;color:#6e5a4f;font-size:0.88rem;padding:2rem 1.25rem;";
    footer.innerHTML =
      '<div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1.5rem;">' +
      '<div><strong style="color:#2c1e16;font-family:Georgia,serif;font-size:1.05rem;">The Velvet Cup</strong><br/>F-7 Markaz, Islamabad<br/>Open Daily 8:00 AM – 11:30 PM<br/><small>&copy; 2026 The Velvet Cup. All rights reserved.</small></div>' +
      groups
        .map(function (g) {
          return (
            '<div><strong style="color:#2c1e16;display:block;margin-bottom:0.45rem;">' +
            g.title +
            '</strong><ul style="list-style:none;padding:0;margin:0;display:grid;gap:0.28rem;">' +
            g.items
              .map(function (it) {
                return (
                  '<li><a href="' +
                  it.href +
                  '" style="color:#6e5a4f;text-decoration:none;">' +
                  it.label +
                  "</a></li>"
                );
              })
              .join("") +
            "</ul></div>"
          );
        })
        .join("") +
      "</div>";
  }

  /* ------------------------------------------------------------------------
     Initialization & Public API
     ------------------------------------------------------------------------ */
  function init() {
    initGlobalDrawer();
    renderGlobalFooter();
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
