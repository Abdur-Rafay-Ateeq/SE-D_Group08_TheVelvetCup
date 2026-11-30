/**
 * The Velvet Cup — Shared Application State, Data & UI Helpers
 * Pure vanilla JS (zero external dependencies) using localStorage.
 */
(function (window, document) {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Storage Keys & Default Constants
     ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    CART: "velvetCup_cart",
    ACCOUNT: "velvetCup_account",
    ORDERS: "velvetCup_orders",
    ACTIVE_ORDER_ID: "velvetCup_activeOrderId",
    VOUCHERS: "velvetCup_vouchers",
    STAMPS: "velvetCup_stamps",
    ACTIVITY: "velvetCup_activity",
  };

  const DEFAULT_TAX_RATE = 0.16; // 16% GST
  const PKR_PER_POINT = 50; // 1 Velvet Point earned per PKR 50 spent
  const STAMPS_PER_FREE_DRINK = 8;

  // Order stages shown on Order Tracking
  const ORDER_STAGES = [
    { key: "Received", title: "Received", detail: "Order confirmed at counter" },
    { key: "Brewing", title: "Brewing", detail: "Between the Bar" },
    { key: "Ready", title: "Ready", detail: "Waiting at Pickup Shelf B" },
  ];

  // Loyalty tiers shown on Reward Hub
  const REWARD_TIERS = [
    { name: "Bronze", minPoints: 0 },
    { name: "Silver", minPoints: 300 },
    { name: "Gold", minPoints: 1000 },
    { name: "Velvet Black", minPoints: 2500 },
  ];

  /* ------------------------------------------------------------------------
     2. Inline SVG Illustrations (Data URIs — Zero Broken Images)
     ------------------------------------------------------------------------ */
  function makeSvgUri(svgBody) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">' +
      '<rect width="320" height="200" fill="#faf6f0"/>' +
      '<circle cx="160" cy="100" r="76" fill="#c69c6d" fill-opacity="0.18"/>' +
      svgBody +
      "</svg>";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  const PERK_ART = {
    espresso: makeSvgUri(
      '<ellipse cx="160" cy="145" rx="58" ry="12" fill="#e5dacb"/>' +
        '<path d="M118 82 h84 v38 a34 34 0 0 1 -84 0 z" fill="#6f4e37"/>' +
        '<path d="M202 90 h14 a14 14 0 0 1 0 26 h-14" fill="none" stroke="#6f4e37" stroke-width="8"/>' +
        '<ellipse cx="160" cy="82" rx="42" ry="9" fill="#2c1e16"/>' +
        '<path d="M148 56 q6 -12 0 -22 M168 58 q6 -12 0 -22" stroke="#c69c6d" stroke-width="4" fill="none" stroke-linecap="round"/>'
    ),
    croissant: makeSvgUri(
      '<ellipse cx="160" cy="144" rx="70" ry="13" fill="#e5dacb"/>' +
        '<path d="M90 120 Q160 58 230 120 Q195 142 160 132 Q125 142 90 120 Z" fill="#c69c6d"/>' +
        '<path d="M126 92 L138 133 M160 82 L160 132 M194 92 L182 133" stroke="#6f4e37" stroke-width="5" stroke-linecap="round"/>'
    ),
    latte: makeSvgUri(
      '<ellipse cx="160" cy="148" rx="64" ry="12" fill="#e5dacb"/>' +
        '<path d="M110 74 h100 v44 a44 44 0 0 1 -100 0 z" fill="#2c1e16"/>' +
        '<path d="M210 82 h16 a15 15 0 0 1 0 30 h-16" fill="none" stroke="#2c1e16" stroke-width="8"/>' +
        '<ellipse cx="160" cy="74" rx="50" ry="11" fill="#c69c6d"/>' +
        '<path d="M160 66 c-14 0 -16 14 0 20 c16 -6 14 -20 0 -20 z" fill="#faf6f0"/>'
    ),
    mug: makeSvgUri(
      '<rect x="115" y="64" width="84" height="84" rx="12" fill="#6f4e37"/>' +
        '<path d="M199 80 h18 a18 18 0 0 1 0 42 h-18" fill="none" stroke="#6f4e37" stroke-width="10"/>' +
        '<rect x="115" y="64" width="84" height="14" rx="6" fill="#c69c6d"/>' +
        '<circle cx="157" cy="110" r="18" fill="none" stroke="#c69c6d" stroke-width="3"/>' +
        '<text x="157" y="115" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#faf6f0">VC</text>'
    ),
    iced: makeSvgUri(
      '<path d="M124 60 h72 l-10 92 h-52 z" fill="#6f4e37"/>' +
        '<path d="M127 84 h66 l-4 32 h-58 z" fill="#c69c6d" fill-opacity="0.75"/>' +
        '<rect x="155" y="34" width="7" height="40" rx="3" transform="rotate(12 155 34)" fill="#2c1e16"/>' +
        '<rect x="138" y="72" width="16" height="16" rx="3" fill="#faf6f0" fill-opacity="0.8"/>' +
        '<rect x="164" y="76" width="16" height="16" rx="3" fill="#faf6f0" fill-opacity="0.8"/>'
    ),
    cinnamon: makeSvgUri(
      '<ellipse cx="160" cy="144" rx="68" ry="12" fill="#e5dacb"/>' +
        '<ellipse cx="160" cy="110" rx="58" ry="30" fill="#c69c6d"/>' +
        '<path d="M160 110 m-34 0 a34 18 0 1 0 68 0 a22 12 0 1 0 -44 0 a10 6 0 1 0 20 0" fill="none" stroke="#6f4e37" stroke-width="6" stroke-linecap="round"/>'
    ),
  };

  /* ------------------------------------------------------------------------
     3. Data-Driven Catalog & Initial Demo Seeds
     ------------------------------------------------------------------------ */
  const PERKS_CATALOG = [
    {
      id: "perk-espresso",
      name: "Espresso",
      category: "Drinks",
      points: 100,
      codePrefix: "VELVET100",
      description: "Rich double-shot house espresso pulled fresh with dark cocoa notes.",
      image: PERK_ART.espresso,
    },
    {
      id: "perk-croissant",
      name: "Butter Croissant",
      category: "Pastries",
      points: 150,
      codePrefix: "VELVET150",
      description: "Flaky French-style laminated pastry baked golden every morning.",
      image: PERK_ART.croissant,
    },
    {
      id: "perk-cinnamon",
      name: "Artisan Cinnamon Roll",
      category: "Pastries",
      points: 180,
      codePrefix: "VELVET180",
      description: "Warm spiced brioche swirl finished with vanilla bean glaze.",
      image: PERK_ART.cinnamon,
    },
    {
      id: "perk-mocha",
      name: "Iced Velvet Mocha",
      category: "Drinks",
      points: 200,
      codePrefix: "VELVET200",
      description: "Chilled espresso shaken with Belgian cocoa and silky cold milk.",
      image: PERK_ART.iced,
    },
    {
      id: "perk-latte",
      name: "Signature Velvet Latte",
      category: "Drinks",
      points: 300,
      codePrefix: "VELVET300",
      description: "Double ristretto layered with micro-foamed milk and toasted caramel.",
      image: PERK_ART.latte,
    },
    {
      id: "perk-mug",
      name: "Velvet Ceramic Mug",
      category: "Merch",
      points: 600,
      codePrefix: "VELVET600",
      description: "12oz stoneware mug in matte espresso with brushed gold crest.",
      image: PERK_ART.mug,
    },
  ];

  // Default account starts with 450 points so both affordable perks (300 pts)
  // and insufficient-points error state (600 pts) can be demonstrated immediately.
  const DEFAULT_ACCOUNT = {
    name: "Ali Khan",
    email: "ali.khan@velvetcup.pk",
    phone: "+92 300 5550142",
    favoriteDrink: "Signature Velvet Latte",
    velvetPoints: 450,
    subscriptionTier: "Velvet Rewards",
    isSignedIn: true,
    memberSince: "2026-01-15",
  };

  const DEFAULT_ORDERS = [
    {
      id: "VC-104",
      date: "2026-11-28T15:10:00",
      estimatedPickup: "3:30 PM",
      pickupLocation: "Gulberg Flagship — 42-B Main Blvd (Shelf B)",
      status: "Brewing",
      items: [
        { name: "Signature Velvet Latte", quantity: 1, price: 650, size: "Regular", milk: "Oat Milk" },
        { name: "Butter Croissant", quantity: 1, price: 420, size: "Warmed", milk: "" },
      ],
      subtotal: 1070,
      tax: 171,
      total: 1241,
      pointsEarned: 24,
    },
    {
      id: "VC-103",
      date: "2026-11-28T13:45:00",
      estimatedPickup: "2:00 PM",
      pickupLocation: "Gulberg Flagship — 42-B Main Blvd (Shelf A)",
      status: "Ready",
      items: [
        { name: "Iced Velvet Mocha", quantity: 2, price: 580, size: "Large", milk: "Whole Milk" },
      ],
      subtotal: 1160,
      tax: 186,
      total: 1346,
      pointsEarned: 26,
    },
  ];

  const DEFAULT_VOUCHERS = [
    {
      id: "vch-seed-1",
      perkName: "Free Pastry Welcome Treat",
      code: "PASTRY100",
      pointsSpent: 0,
      redeemedAt: "2026-11-20",
      used: false,
    },
  ];

  const DEFAULT_ACTIVITY = [
    { id: "act-1", label: "Signature Velvet Latte", delta: 25, date: "Today" },
    { id: "act-2", label: "Weekend Roast Bonus", delta: 50, date: "Yesterday" },
    { id: "act-3", label: "Butter Croissant Perk", delta: -150, date: "Nov 24" },
  ];

  const DEFAULT_STAMPS = {
    count: 6, // "2 more = Free" out of 8 stamps
  };

  /* ------------------------------------------------------------------------
     4. Storage & Formatting Helpers
     ------------------------------------------------------------------------ */
  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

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

  function ensureSeededData() {
    if (window.localStorage.getItem(STORAGE_KEYS.ACCOUNT) === null) {
      writeStorage(STORAGE_KEYS.ACCOUNT, DEFAULT_ACCOUNT);
    }
    if (window.localStorage.getItem(STORAGE_KEYS.ORDERS) === null) {
      writeStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
    }
    if (window.localStorage.getItem(STORAGE_KEYS.ACTIVE_ORDER_ID) === null) {
      writeStorage(STORAGE_KEYS.ACTIVE_ORDER_ID, DEFAULT_ORDERS[0].id);
    }
    if (window.localStorage.getItem(STORAGE_KEYS.VOUCHERS) === null) {
      writeStorage(STORAGE_KEYS.VOUCHERS, DEFAULT_VOUCHERS);
    }
    if (window.localStorage.getItem(STORAGE_KEYS.ACTIVITY) === null) {
      writeStorage(STORAGE_KEYS.ACTIVITY, DEFAULT_ACTIVITY);
    }
    if (window.localStorage.getItem(STORAGE_KEYS.STAMPS) === null) {
      writeStorage(STORAGE_KEYS.STAMPS, DEFAULT_STAMPS);
    }
  }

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

  function formatPoints(points) {
    const safe = Math.max(0, Math.floor(Number(points) || 0));
    return safe.toLocaleString("en-US");
  }

  function buildItemKey(item) {
    if (item.key) return String(item.key);
    const id = String(item.id || item.name || "item").trim();
    const size = item.size ? String(item.size).trim() : "";
    const milk = item.milk ? String(item.milk).trim() : "";
    return [id, size, milk].filter(Boolean).join("::");
  }

  /* ------------------------------------------------------------------------
     5. Cart Management (Preserved from Shared Base)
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
    if (!item || (!item.id && !item.name)) return getCart();
    const qty = Math.max(1, Math.floor(Number(quantity) || Number(item.quantity) || 1));
    const price = Math.max(0, Number(item.price) || 0);
    const key = buildItemKey(item);
    const cart = getCart();
    const existing = cart.find(function (entry) {
      return entry.key === key;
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
    const next = cart.filter(function (entry) {
      return entry.key !== target && String(entry.id) !== target;
    });
    if (next.length !== cart.length) {
      saveCart(next);
    }
    return next;
  }

  function updateQuantity(idOrKey, quantity) {
    const target = String(idOrKey);
    const qty = Math.floor(Number(quantity));
    if (!Number.isFinite(qty) || qty <= 0) return removeFromCart(target);

    const cart = getCart();
    const item = cart.find(function (entry) {
      return entry.key === target || String(entry.id) === target;
    });
    if (!item) return cart;
    item.quantity = qty;
    saveCart(cart);
    return cart;
  }

  function clearCart() {
    saveCart([]);
    return [];
  }

  function getCartTotals(taxRate) {
    const rate = typeof taxRate === "number" && taxRate >= 0 ? taxRate : DEFAULT_TAX_RATE;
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
    const badges = document.querySelectorAll("[data-cart-count], #cart-count, .cart-badge, .cart-count");
    badges.forEach(function (el) {
      el.textContent = String(totals.itemCount);
    });
  }

  /* ------------------------------------------------------------------------
     6. Account, Points, Activity, Stamps & Vouchers (localStorage)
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

  function getActivity() {
    const list = readStorage(STORAGE_KEYS.ACTIVITY, DEFAULT_ACTIVITY);
    return Array.isArray(list) ? list : [];
  }

  function logActivity(label, delta) {
    const list = getActivity();
    list.unshift({
      id: "act-" + Date.now().toString(36),
      label: String(label),
      delta: Math.round(Number(delta) || 0),
      date: "Just now",
    });
    writeStorage(STORAGE_KEYS.ACTIVITY, list.slice(0, 12));
  }

  function addVelvetPoints(points, reason) {
    const delta = Math.max(0, Math.floor(Number(points) || 0));
    if (delta === 0) return getVelvetPoints();
    const account = updateAccount({
      velvetPoints: getAccount().velvetPoints + delta,
    });
    logActivity(reason || "Points Earned", delta);
    showToast("+" + delta + " Velvet Points" + (reason ? " (" + reason + ")" : "") + "!", "success");
    return account.velvetPoints;
  }

  function redeemVelvetPoints(points, reason) {
    const cost = Math.max(0, Math.floor(Number(points) || 0));
    const current = getAccount().velvetPoints;

    if (cost <= 0) {
      return { success: false, balance: current, message: "Invalid point amount." };
    }
    if (current < cost) {
      const shortage = cost - current;
      const msg = "You have " + current + " pts, but need " + cost + " pts (" + shortage + " more pts needed).";
      showToast("Not enough Velvet Points to redeem.", "error");
      return {
        success: false,
        balance: current,
        shortage: shortage,
        message: msg,
      };
    }

    const updated = updateAccount({ velvetPoints: current - cost });
    logActivity(reason || "Perk Redeemed", -cost);
    showToast("Redeemed " + cost + " Velvet Points.", "success");
    return {
      success: true,
      balance: updated.velvetPoints,
      message: "Points redeemed.",
    };
  }

  function getVouchers() {
    const list = readStorage(STORAGE_KEYS.VOUCHERS, DEFAULT_VOUCHERS);
    return Array.isArray(list) ? list : [];
  }

  function saveVouchers(vouchers) {
    writeStorage(STORAGE_KEYS.VOUCHERS, vouchers);
  }

  function getStamps() {
    const data = readStorage(STORAGE_KEYS.STAMPS, DEFAULT_STAMPS);
    const count = Math.max(0, Math.min(STAMPS_PER_FREE_DRINK, Number(data.count) || 0));
    return { count: count, total: STAMPS_PER_FREE_DRINK };
  }

  function addStamp() {
    const current = getStamps();
    if (current.count + 1 >= STAMPS_PER_FREE_DRINK) {
      // Completed 8-cup stamp card: unlock a free drink voucher and reset card
      writeStorage(STORAGE_KEYS.STAMPS, { count: 0 });
      const vouchers = getVouchers();
      vouchers.unshift({
        id: "vch-" + Date.now().toString(36),
        perkName: "8-Cup Free Drink Reward",
        code: "FREE8CUP",
        pointsSpent: 0,
        redeemedAt: new Date().toISOString().slice(0, 10),
        used: false,
      });
      saveVouchers(vouchers);
      addVelvetPoints(25, "8th Cup Bonus");
      showToast("8-Cup card complete! Free Drink voucher unlocked.", "success");
      return { completed: true, count: 0 };
    }

    const nextCount = current.count + 1;
    writeStorage(STORAGE_KEYS.STAMPS, { count: nextCount });
    addVelvetPoints(25, "Cup Stamp #" + nextCount);
    return { completed: false, count: nextCount };
  }

  function getTierDetails(points) {
    let currentTier = REWARD_TIERS[0];
    let nextTier = REWARD_TIERS[1];

    for (let i = 0; i < REWARD_TIERS.length; i++) {
      if (points >= REWARD_TIERS[i].minPoints) {
        currentTier = REWARD_TIERS[i];
        nextTier = REWARD_TIERS[i + 1] || null;
      }
    }

    let progressPercent = 100;
    let pointsToNext = 0;
    if (nextTier) {
      const span = nextTier.minPoints - currentTier.minPoints;
      const gained = points - currentTier.minPoints;
      progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
      pointsToNext = Math.max(0, nextTier.minPoints - points);
    }

    return {
      currentTier: currentTier,
      nextTier: nextTier,
      progressPercent: progressPercent,
      pointsToNext: pointsToNext,
    };
  }

  function updatePointsBadge() {
    const account = getAccount();
    const label = account.isSignedIn ? formatPoints(account.velvetPoints) : "Sign In";
    const els = document.querySelectorAll("[data-points-count], #velvet-points, .points-badge");
    els.forEach(function (el) {
      el.textContent = label;
    });
  }

  /* ------------------------------------------------------------------------
     7. Order Tracking Storage Helpers
     ------------------------------------------------------------------------ */
  function getOrderHistory() {
    const orders = readStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
    return Array.isArray(orders) && orders.length ? orders : clone(DEFAULT_ORDERS);
  }

  function saveOrders(orders) {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }

  function getActiveOrderId() {
    return readStorage(STORAGE_KEYS.ACTIVE_ORDER_ID, DEFAULT_ORDERS[0].id);
  }

  function setActiveOrderId(orderId) {
    writeStorage(STORAGE_KEYS.ACTIVE_ORDER_ID, String(orderId));
  }

  function placeOrder(customerDetails) {
    const cart = getCart();
    const items =
      cart.length > 0
        ? clone(cart)
        : [
            { name: "Velvet Cortado", quantity: 1, price: 520, size: "Regular", milk: "Whole Milk" },
            { name: "Artisan Cinnamon Roll", quantity: 1, price: 450, size: "Warmed", milk: "" },
          ];

    let subtotal = 0;
    items.forEach(function (item) {
      subtotal += (Number(item.price) || 0) * (Number(item.quantity) || 1);
    });
    const tax = Math.round(subtotal * DEFAULT_TAX_RATE);
    const total = subtotal + tax;
    const pointsEarned = Math.max(10, Math.floor(total / PKR_PER_POINT));

    const order = {
      id: "VC-" + Math.floor(105 + Math.random() * 890),
      date: new Date().toISOString(),
      estimatedPickup: "In 15 mins",
      pickupLocation: "Gulberg Flagship — 42-B Main Blvd (Shelf B)",
      items: items,
      subtotal: subtotal,
      tax: tax,
      total: total,
      pointsEarned: pointsEarned,
      status: "Received",
      customer: customerDetails || {},
    };

    const history = getOrderHistory();
    history.unshift(order);
    saveOrders(history);
    setActiveOrderId(order.id);
    addVelvetPoints(pointsEarned, "Order #" + order.id);

    if (cart.length > 0) clearCart();
    showToast("Order " + order.id + " placed! Earned " + pointsEarned + " pts.", "success");
    return order;
  }

  /* ------------------------------------------------------------------------
     8. Shared Navigation, Mobile Menu & Toast UI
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
      if (!href || href.startsWith("#") || href.indexOf("#") !== -1) {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
        return;
      }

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

    const timeout = typeof duration === "number" ? duration : 3200;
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
     9. Page 1 Controller — Order Tracking (order-tracking.html)
     ------------------------------------------------------------------------ */
  function initOrderTrackingPage() {
    const root = document.getElementById("order-tracking-app");
    if (!root) return;

    const selectEl = document.getElementById("order-select");
    const lookupForm = document.getElementById("order-lookup-form");
    const lookupInput = document.getElementById("order-lookup-input");
    const orderIdDisplay = document.getElementById("active-order-id");
    const pickupTimeDisplay = document.getElementById("active-pickup-time");
    const statusBadge = document.getElementById("active-status-badge");
    const stepperEl = document.getElementById("order-stepper");
    const statusMessageEl = document.getElementById("order-status-message");
    const itemsListEl = document.getElementById("order-items-list");
    const subtotalEl = document.getElementById("order-subtotal");
    const taxEl = document.getElementById("order-tax");
    const totalEl = document.getElementById("order-total");
    const pointsEl = document.getElementById("order-points-earned");
    const pickupBranchEl = document.getElementById("pickup-branch-text");
    const advanceBtn = document.getElementById("advance-status-btn");
    const resetBtn = document.getElementById("reset-status-btn");
    const newOrderBtn = document.getElementById("place-demo-order-btn");
    const helpToggleBtn = document.getElementById("toggle-help-btn");
    const helpPanel = document.getElementById("pickup-help-panel");

    function renderOrderPage() {
      const orders = getOrderHistory();
      let activeId = getActiveOrderId();
      let activeOrder = orders.find(function (o) {
        return o.id === activeId;
      });
      if (!activeOrder) {
        activeOrder = orders[0];
        activeId = activeOrder.id;
        setActiveOrderId(activeId);
      }

      // Populate order switcher dropdown dynamically from localStorage
      selectEl.innerHTML = "";
      orders.forEach(function (order) {
        const opt = document.createElement("option");
        opt.value = order.id;
        opt.textContent = "#" + order.id + " — " + order.status + " (" + order.estimatedPickup + ")";
        if (order.id === activeOrder.id) opt.selected = true;
        selectEl.appendChild(opt);
      });

      orderIdDisplay.textContent = "Order ID #" + activeOrder.id;
      pickupTimeDisplay.textContent = "Est. Pickup: " + activeOrder.estimatedPickup;
      statusBadge.textContent = activeOrder.status;
      pickupBranchEl.textContent = activeOrder.pickupLocation || "Gulberg Flagship — 42-B Main Blvd";

      // Render 3-stage progress stepper
      const currentIdx = ORDER_STAGES.findIndex(function (s) {
        return s.key === activeOrder.status;
      });
      const safeIdx = currentIdx === -1 ? 0 : currentIdx;

      stepperEl.innerHTML = "";
      ORDER_STAGES.forEach(function (stage, idx) {
        const step = document.createElement("div");
        const stateClass =
          idx < safeIdx ? "is-complete" : idx === safeIdx ? "is-current" : "";
        step.className = "step-item " + stateClass;
        step.innerHTML =
          '<span class="step-dot">' +
          (idx < safeIdx ? "✓" : String(idx + 1)) +
          "</span>" +
          '<span class="step-label">' +
          stage.title +
          "</span>" +
          '<span class="step-sub">' +
          stage.detail +
          "</span>";
        stepperEl.appendChild(step);
      });

      const currentStageObj = ORDER_STAGES[safeIdx];
      statusMessageEl.textContent =
        "Current status: " + currentStageObj.title + " — " + currentStageObj.detail + ".";

      // Enable/disable advance button when order is already Ready
      advanceBtn.disabled = safeIdx >= ORDER_STAGES.length - 1;

      // Render item summary dynamically
      itemsListEl.innerHTML = "";
      activeOrder.items.forEach(function (item) {
        const li = document.createElement("li");
        li.className = "summary-row";
        const metaParts = [item.size, item.milk].filter(Boolean).join(" · ");
        li.innerHTML =
          "<div><strong>" +
          item.quantity +
          "x " +
          item.name +
          "</strong>" +
          (metaParts ? '<div class="step-sub">' + metaParts + "</div>" : "") +
          "</div>" +
          '<span class="price">' +
          formatPKR((Number(item.price) || 0) * (Number(item.quantity) || 1)) +
          "</span>";
        itemsListEl.appendChild(li);
      });

      subtotalEl.textContent = formatPKR(activeOrder.subtotal);
      taxEl.textContent = formatPKR(activeOrder.tax);
      totalEl.textContent = formatPKR(activeOrder.total);
      pointsEl.textContent = "+" + (activeOrder.pointsEarned || 0) + " Velvet Points";
    }

    selectEl.addEventListener("change", function () {
      setActiveOrderId(selectEl.value);
      renderOrderPage();
    });

    lookupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const query = lookupInput.value.trim().toUpperCase().replace(/^#/, "");
      if (!query) return;
      const orders = getOrderHistory();
      const found = orders.find(function (o) {
        return o.id.toUpperCase() === query;
      });
      if (!found) {
        showToast("No order found matching #" + query + ".", "error");
        return;
      }
      setActiveOrderId(found.id);
      lookupInput.value = "";
      renderOrderPage();
      showToast("Loaded order #" + found.id + ".", "success");
    });

    advanceBtn.addEventListener("click", function () {
      const orders = getOrderHistory();
      const activeId = getActiveOrderId();
      const order = orders.find(function (o) {
        return o.id === activeId;
      });
      if (!order) return;

      const idx = ORDER_STAGES.findIndex(function (s) {
        return s.key === order.status;
      });
      if (idx < ORDER_STAGES.length - 1) {
        order.status = ORDER_STAGES[idx + 1].key;
        saveOrders(orders);
        renderOrderPage();
        showToast("Order #" + order.id + " is now " + order.status + ".", "success");
      }
    });

    resetBtn.addEventListener("click", function () {
      const orders = getOrderHistory();
      const activeId = getActiveOrderId();
      const order = orders.find(function (o) {
        return o.id === activeId;
      });
      if (!order) return;
      order.status = "Received";
      saveOrders(orders);
      renderOrderPage();
      showToast("Order #" + order.id + " reset to Received.", "success");
    });

    newOrderBtn.addEventListener("click", function () {
      placeOrder({ name: getAccount().name });
      renderOrderPage();
    });

    helpToggleBtn.addEventListener("click", function () {
      const isHidden = helpPanel.classList.toggle("is-hidden");
      helpToggleBtn.setAttribute("aria-expanded", String(!isHidden));
    });

    renderOrderPage();
  }

  /* ------------------------------------------------------------------------
     10. Page 2 Controller — Reward Hub (reward-hub.html)
     ------------------------------------------------------------------------ */
  function initRewardHubPage() {
    const root = document.getElementById("reward-hub-app");
    if (!root) return;

    const authBtn = document.getElementById("hub-auth-btn");
    const signInCard = document.getElementById("hub-signin-card");
    const signInForm = document.getElementById("hub-signin-form");
    const hubDashboard = document.getElementById("hub-dashboard");
    const memberTierBadge = document.getElementById("member-tier-badge");
    const memberNameEl = document.getElementById("member-name");
    const memberPointsEl = document.getElementById("member-points");
    const tierHintEl = document.getElementById("tier-progress-hint");
    const tierProgressBar = document.getElementById("tier-progress-fill");
    const tierStepperEl = document.getElementById("tier-stepper");
    const stampGridEl = document.getElementById("stamp-grid");
    const stampStatusEl = document.getElementById("stamp-status-text");
    const collectStampBtn = document.getElementById("collect-stamp-btn");
    const activityListEl = document.getElementById("activity-list");
    const resetDemoBtn = document.getElementById("reset-demo-btn");

    function renderRewardHub() {
      const account = getAccount();
      updatePointsBadge();

      if (!account.isSignedIn) {
        authBtn.textContent = "Sign In";
        signInCard.classList.remove("is-hidden");
        hubDashboard.classList.add("is-hidden");
        return;
      }

      authBtn.textContent = "Sign Out";
      signInCard.classList.add("is-hidden");
      hubDashboard.classList.remove("is-hidden");

      const tierInfo = getTierDetails(account.velvetPoints);
      memberTierBadge.textContent = "Velvet " + tierInfo.currentTier.name + " Member";
      memberNameEl.textContent = account.name;
      memberPointsEl.textContent = formatPoints(account.velvetPoints) + " Velvet Points";

      if (tierInfo.nextTier) {
        tierHintEl.textContent =
          formatPoints(tierInfo.pointsToNext) +
          " pts away from " +
          tierInfo.nextTier.name +
          " tier";
      } else {
        tierHintEl.textContent = "Top Velvet Black tier unlocked!";
      }
      tierProgressBar.style.width = tierInfo.progressPercent + "%";

      // Render 4 loyalty tiers dynamically
      tierStepperEl.innerHTML = "";
      REWARD_TIERS.forEach(function (tier) {
        const unlocked = account.velvetPoints >= tier.minPoints;
        const isCurrent = tier.name === tierInfo.currentTier.name;
        const item = document.createElement("div");
        item.className =
          "step-item " + (isCurrent ? "is-current" : unlocked ? "is-complete" : "");
        item.innerHTML =
          '<span class="step-dot">' +
          (unlocked ? "★" : "•") +
          "</span>" +
          '<span class="step-label">' +
          tier.name +
          "</span>" +
          '<span class="step-sub">' +
          formatPoints(tier.minPoints) +
          "+ pts</span>";
        tierStepperEl.appendChild(item);
      });

      // Render 8-cup stamp card dynamically
      const stamps = getStamps();
      const remaining = stamps.total - stamps.count;
      stampStatusEl.textContent =
        remaining + " more " + (remaining === 1 ? "cup" : "cups") + " = Free Drink!";
      stampGridEl.innerHTML = "";

      for (let i = 1; i <= stamps.total; i++) {
        const cup = document.createElement("div");
        const isStamped = i <= stamps.count;
        cup.className = "stamp-cup " + (isStamped ? "is-stamped" : "");
        cup.setAttribute("aria-label", "Cup " + i + (isStamped ? " stamped" : " empty"));
        cup.innerHTML = isStamped ? "☕<br><span>#" + i + "</span>" : "<span>#" + i + "</span>";
        stampGridEl.appendChild(cup);
      }

      // Render recent activity list dynamically
      const activities = getActivity();
      activityListEl.innerHTML = "";
      activities.forEach(function (entry) {
        const li = document.createElement("li");
        li.className = "summary-row";
        const isPositive = entry.delta >= 0;
        const badgeClass = isPositive ? "badge badge--success" : "badge badge--error";
        const sign = isPositive ? "+" : "";
        li.innerHTML =
          "<div><strong>" +
          entry.label +
          '</strong><div class="step-sub">' +
          entry.date +
          "</div></div>" +
          '<span class="' +
          badgeClass +
          '">' +
          sign +
          entry.delta +
          " pts</span>";
        activityListEl.appendChild(li);
      });
    }

    authBtn.addEventListener("click", function () {
      const account = getAccount();
      if (account.isSignedIn) {
        updateAccount({ isSignedIn: false });
        showToast("Signed out of Velvet Rewards.", "success");
        renderRewardHub();
      } else {
        signInCard.scrollIntoView({ behavior: "smooth" });
      }
    });

    signInForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = document.getElementById("hub-email").value.trim();
      const password = document.getElementById("hub-password").value.trim();
      if (!email || !password) {
        showToast("Please enter both email and password.", "error");
        return;
      }
      const derivedName = email.split("@")[0].replace(/[._-]+/g, " ");
      const displayName = derivedName
        ? derivedName.replace(/\b\w/g, function (c) {
            return c.toUpperCase();
          })
        : DEFAULT_ACCOUNT.name;

      updateAccount({
        email: email,
        name: displayName,
        isSignedIn: true,
      });
      showToast("Welcome back, " + displayName + "!", "success");
      renderRewardHub();
    });

    collectStampBtn.addEventListener("click", function () {
      addStamp();
      renderRewardHub();
    });

    resetDemoBtn.addEventListener("click", function () {
      writeStorage(STORAGE_KEYS.ACCOUNT, DEFAULT_ACCOUNT);
      writeStorage(STORAGE_KEYS.STAMPS, DEFAULT_STAMPS);
      writeStorage(STORAGE_KEYS.ACTIVITY, DEFAULT_ACTIVITY);
      writeStorage(STORAGE_KEYS.VOUCHERS, DEFAULT_VOUCHERS);
      writeStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
      writeStorage(STORAGE_KEYS.ACTIVE_ORDER_ID, DEFAULT_ORDERS[0].id);
      showToast("Demo data reset to 450 Velvet Points.", "success");
      renderRewardHub();
    });

    renderRewardHub();
  }

  /* ------------------------------------------------------------------------
     11. Page 3 Controller — Redeem Perks (redeem-perks.html)
     ------------------------------------------------------------------------ */
  function initRedeemPerksPage() {
    const root = document.getElementById("redeem-perks-app");
    if (!root) return;

    const balancePill = document.getElementById("redeem-balance-pill");
    const authBtn = document.getElementById("redeem-auth-btn");
    const signInBox = document.getElementById("redeem-signin-box");
    const signInForm = document.getElementById("redeem-signin-form");
    const errorBox = document.getElementById("redeem-error-box");
    const errorText = document.getElementById("redeem-error-text");
    const dismissErrorBtn = document.getElementById("dismiss-error-btn");
    const unlockedBox = document.getElementById("voucher-unlocked-box");
    const unlockedTitle = document.getElementById("unlocked-perk-name");
    const unlockedCode = document.getElementById("unlocked-perk-code");
    const unlockedBalance = document.getElementById("unlocked-balance-text");
    const filterButtons = document.querySelectorAll("[data-perk-filter]");
    const perksGrid = document.getElementById("perks-grid");
    const vouchersGrid = document.getElementById("my-vouchers-grid");

    let activeFilter = "All";

    function matchesFilter(perk) {
      if (activeFilter === "All") return true;
      if (activeFilter === "Under 200") return perk.points < 200;
      return perk.category === activeFilter;
    }

    function renderRedeemPage() {
      const account = getAccount();
      updatePointsBadge();

      if (account.isSignedIn) {
        balancePill.textContent = "Balance: " + formatPoints(account.velvetPoints) + " pts";
        authBtn.textContent = "Sign Out";
        signInBox.classList.add("is-hidden");
      } else {
        balancePill.textContent = "Signed Out";
        authBtn.textContent = "Sign In";
        signInBox.classList.remove("is-hidden");
      }

      // Render data-driven perk cards
      const filteredPerks = PERKS_CATALOG.filter(matchesFilter);
      perksGrid.innerHTML = "";

      filteredPerks.forEach(function (perk) {
        const canAfford = account.isSignedIn && account.velvetPoints >= perk.points;
        const shortfall = Math.max(0, perk.points - account.velvetPoints);

        const card = document.createElement("article");
        card.className = "card";
        card.innerHTML =
          '<img class="card-media" src="' +
          perk.image +
          '" alt="' +
          perk.name +
          '" loading="lazy">' +
          '<div class="card-header">' +
          '<h3 class="card-title">' +
          perk.name +
          "</h3>" +
          '<span class="card-meta">' +
          perk.points +
          " pts</span>" +
          "</div>" +
          '<span class="badge">' +
          perk.category +
          "</span>" +
          "<p>" +
          perk.description +
          "</p>" +
          (account.isSignedIn && !canAfford
            ? '<p class="shortfall-note">Need ' + shortfall + " more pts</p>"
            : "") +
          '<div class="card-actions">' +
          '<button type="button" class="btn ' +
          (canAfford ? "btn-primary" : "btn-secondary") +
          '" data-redeem-id="' +
          perk.id +
          '">Redeem</button>' +
          "</div>";

        perksGrid.appendChild(card);
      });

      // Render saved vouchers from localStorage
      const vouchers = getVouchers();
      vouchersGrid.innerHTML = "";
      vouchers.forEach(function (voucher) {
        const item = document.createElement("article");
        item.className = "card card-static";
        item.innerHTML =
          '<div class="card-header">' +
          '<h3 class="card-title">' +
          voucher.perkName +
          "</h3>" +
          '<span class="badge ' +
          (voucher.used ? "" : "badge--success") +
          '">' +
          (voucher.used ? "Used" : "Active") +
          "</span>" +
          "</div>" +
          '<p>Voucher Code: <span class="voucher-code">' +
          voucher.code +
          "</span></p>" +
          '<p class="step-sub">Saved to device on ' +
          voucher.redeemedAt +
          "</p>" +
          '<div class="card-actions">' +
          '<button type="button" class="btn btn-sm btn-secondary" data-toggle-voucher="' +
          voucher.id +
          '">' +
          (voucher.used ? "Mark Active" : "Mark as Used") +
          "</button>" +
          "</div>";
        vouchersGrid.appendChild(item);
      });
    }

    // Filter tabs listener
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-perk-filter") || "All";
        filterButtons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        renderRedeemPage();
      });
    });

    // Sign In / Sign Out handlers (matches mobile prototype State 1)
    authBtn.addEventListener("click", function () {
      const account = getAccount();
      if (account.isSignedIn) {
        updateAccount({ isSignedIn: false });
        errorBox.classList.add("is-hidden");
        unlockedBox.classList.add("is-hidden");
        showToast("Signed out. Sign in to redeem perks.", "success");
        renderRedeemPage();
      } else {
        signInBox.scrollIntoView({ behavior: "smooth" });
      }
    });

    signInForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = document.getElementById("redeem-email").value.trim();
      const password = document.getElementById("redeem-password").value.trim();
      if (!email || !password) {
        showToast("Please enter email and password to sign in.", "error");
        return;
      }
      updateAccount({ email: email, isSignedIn: true });
      showToast("Signed in! Balance: " + getVelvetPoints() + " pts.", "success");
      renderRedeemPage();
    });

    // Redeem button delegation (matches mobile prototype States 2, 3, and 4)
    perksGrid.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-redeem-id]");
      if (!btn) return;

      const account = getAccount();
      if (!account.isSignedIn) {
        showToast("Please sign in first to redeem perks.", "error");
        signInBox.classList.remove("is-hidden");
        signInBox.scrollIntoView({ behavior: "smooth" });
        return;
      }

      const perkId = btn.getAttribute("data-redeem-id");
      const perk = PERKS_CATALOG.find(function (p) {
        return p.id === perkId;
      });
      if (!perk) return;

      const result = redeemVelvetPoints(perk.points, perk.name);
      if (!result.success) {
        // State 3: Insufficient Points Error Message
        unlockedBox.classList.add("is-hidden");
        errorText.textContent =
          "You have " +
          result.balance +
          " pts, but " +
          perk.name +
          " requires " +
          perk.points +
          " pts (" +
          result.shortage +
          " more pts needed).";
        errorBox.classList.remove("is-hidden");
        errorBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      // State 4: Voucher Unlocked & Stored in localStorage
      errorBox.classList.add("is-hidden");
      const vouchers = getVouchers();
      const newVoucher = {
        id: "vch-" + Date.now().toString(36),
        perkName: perk.name,
        code: perk.codePrefix,
        pointsSpent: perk.points,
        redeemedAt: new Date().toISOString().slice(0, 10),
        used: false,
      };
      vouchers.unshift(newVoucher);
      saveVouchers(vouchers);

      unlockedTitle.textContent = perk.name;
      unlockedCode.textContent = "Code: " + newVoucher.code;
      unlockedBalance.textContent =
        "Balance: " + formatPoints(result.balance) + " pts saved to device";
      unlockedBox.classList.remove("is-hidden");
      unlockedBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

      renderRedeemPage();
    });

    dismissErrorBtn.addEventListener("click", function () {
      errorBox.classList.add("is-hidden");
    });

    // Toggle voucher used/active state in localStorage
    vouchersGrid.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-toggle-voucher]");
      if (!btn) return;
      const targetId = btn.getAttribute("data-toggle-voucher");
      const vouchers = getVouchers();
      const found = vouchers.find(function (v) {
        return v.id === targetId;
      });
      if (!found) return;
      found.used = !found.used;
      saveVouchers(vouchers);
      renderRedeemPage();
    });

    renderRedeemPage();
  }

  /* ------------------------------------------------------------------------
     12. App Initialization & Public API
     ------------------------------------------------------------------------ */
  function init() {
    ensureSeededData();
    highlightActiveNav();
    initMobileMenu();
    updateCartBadge();
    updatePointsBadge();

    // Initialize whichever page is currently open
    initOrderTrackingPage();
    initRewardHubPage();
    initRedeemPerksPage();
  }

  window.VelvetApp = {
    STORAGE_KEYS: STORAGE_KEYS,
    PERKS_CATALOG: PERKS_CATALOG,
    REWARD_TIERS: REWARD_TIERS,
    getCart: getCart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQuantity: updateQuantity,
    clearCart: clearCart,
    getCartTotals: getCartTotals,
    getAccount: getAccount,
    updateAccount: updateAccount,
    getVelvetPoints: getVelvetPoints,
    addVelvetPoints: addVelvetPoints,
    redeemVelvetPoints: redeemVelvetPoints,
    getOrderHistory: getOrderHistory,
    placeOrder: placeOrder,
    getVouchers: getVouchers,
    formatPKR: formatPKR,
    showToast: showToast,
    init: init,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
