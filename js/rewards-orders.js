/**
 * The Velvet Cup — Order Tracking, Reward Hub & Redeem Perks Logic
 * Syncs with localStorage and VelvetApp (when available).
 */
(function (window, document) {
  "use strict";

  var KEYS = {
    ORDERS: "velvetCup_trackOrders",
    REWARDS: "velvetCup_rewardsState",
  };

  var ORDER_STEPS = [
    { key: "Received", label: "Received", sub: "Ticket at espresso bar" },
    { key: "Brewing", label: "Brewing", sub: "Pulling single-origin shot" },
    { key: "Ready for Pickup", label: "Ready for Pickup", sub: "Waiting on Shelf B" },
  ];

  var TIER_MILESTONES = [
    { name: "Bronze", min: 0 },
    { name: "Silver", min: 250 },
    { name: "Gold", min: 1000 },
    { name: "Velvet Black", min: 2500 },
  ];

  var PERKS_CATALOG = [
    {
      id: "perk-latte",
      name: "Signature Velvet Latte",
      category: "Drinks",
      points: 300,
      code: "VELVET300",
      desc: "Handcrafted double ristretto with silky micro-foam.",
    },
    {
      id: "perk-croissant",
      name: "Warm Almond Croissant",
      category: "Pastries",
      points: 180,
      code: "PASTRY180",
      desc: "Flaky laminated butter croissant with toasted almonds.",
    },
    {
      id: "perk-coldbrew",
      name: "24-Hr Gold Cold Brew",
      category: "Drinks",
      points: 220,
      code: "COLD220",
      desc: "Slow-steeped Ethiopian single origin served over crystal ice.",
    },
    {
      id: "perk-cookie",
      name: "Espresso Sea-Salt Cookie",
      category: "Pastries",
      points: 140,
      code: "COOKIE140",
      desc: "Dark chocolate chunks with roasted espresso sugar.",
    },
    {
      id: "perk-tumbler",
      name: "Velvet Insulated Tumbler",
      category: "Merch",
      points: 650,
      code: "TUMBLER650",
      desc: "Matte espresso stainless steel travel cup (12 oz).",
    },
    {
      id: "perk-beans",
      name: "House Roast Mini Bag (150g)",
      category: "Merch",
      points: 420,
      code: "BEANS420",
      desc: "Freshly roasted whole beans from our F-7 roastery.",
    },
  ];

  var DEFAULT_ORDERS = [
    {
      id: "VC-104",
      pickupTime: "3:30 PM",
      branch: "F-7 Markaz Flagship — Express Counter (Shelf B)",
      statusIndex: 1,
      items: [
        { name: "Signature Velvet Latte (Medium, Oat Milk)", qty: 1, price: 680 },
        { name: "Warm Almond Croissant", qty: 1, price: 520 },
      ],
    },
    {
      id: "VC-103",
      pickupTime: "2:15 PM",
      branch: "F-7 Markaz Flagship — Express Counter (Shelf A)",
      statusIndex: 2,
      items: [
        { name: "Spanish Rose Latte (Large, Whole Milk)", qty: 2, price: 750 },
      ],
    },
  ];

  var DEFAULT_REWARDS = {
    signedIn: true,
    name: "Ali Khan",
    email: "ali.khan@velvetcup.pk",
    points: 450,
    stamps: 6,
    activity: [
      { label: "Order #VC-104 — Velvet Latte & Croissant", delta: "+24 pts", date: "Today" },
      { label: "8-Cup Stamp Bonus", delta: "+25 pts", date: "Yesterday" },
      { label: "Welcome Tasting Club Bonus", delta: "+100 pts", date: "This Week" },
    ],
    vouchers: [
      { name: "Free Espresso Shot Upgrade", code: "SHOTFREE", date: "Active" },
    ],
  };

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : JSON.parse(JSON.stringify(fallback));
    } catch (e) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function writeJSON(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function formatPKR(num) {
    if (window.VelvetApp && typeof window.VelvetApp.formatPKR === "function") {
      return window.VelvetApp.formatPKR(num);
    }
    return "PKR " + Math.round(Number(num) || 0).toLocaleString();
  }

  function toast(msg, type) {
    if (window.VelvetApp && typeof window.VelvetApp.showToast === "function") {
      window.VelvetApp.showToast(msg, type || "success");
    }
  }

  function getOrders() {
    var list = readJSON(KEYS.ORDERS, DEFAULT_ORDERS);
    if (!Array.isArray(list) || list.length === 0) {
      list = JSON.parse(JSON.stringify(DEFAULT_ORDERS));
      writeJSON(KEYS.ORDERS, list);
    }
    return list;
  }

  function saveOrders(list) {
    writeJSON(KEYS.ORDERS, list);
  }

  function getRewards() {
    var state = readJSON(KEYS.REWARDS, DEFAULT_REWARDS);
    if (!state || typeof state !== "object") {
      state = JSON.parse(JSON.stringify(DEFAULT_REWARDS));
    }
    if (!Array.isArray(state.activity)) state.activity = [];
    if (!Array.isArray(state.vouchers)) state.vouchers = [];
    return state;
  }

  function saveRewards(state) {
    writeJSON(KEYS.REWARDS, state);
    if (window.VelvetApp && typeof window.VelvetApp.updateAccount === "function") {
      window.VelvetApp.updateAccount({
        name: state.name,
        email: state.email,
        velvetPoints: state.points,
      });
    }
  }

  /* ========================================================================
     1. Order Tracking Page
     ======================================================================== */
  function initOrderTracking() {
    var app = document.getElementById("order-tracking-app");
    if (!app) return;

    var selectEl = document.getElementById("order-select");
    var lookupForm = document.getElementById("order-lookup-form");
    var lookupInput = document.getElementById("order-lookup-input");
    var placeDemoBtn = document.getElementById("place-demo-order-btn");
    var advanceBtn = document.getElementById("advance-status-btn");
    var resetBtn = document.getElementById("reset-status-btn");
    var helpBtn = document.getElementById("toggle-help-btn");
    var helpPanel = document.getElementById("pickup-help-panel");

    var orders = getOrders();
    var activeId = orders[0].id;

    function renderSelect() {
      if (!selectEl) return;
      selectEl.innerHTML = "";
      orders.forEach(function (ord) {
        var opt = document.createElement("option");
        opt.value = ord.id;
        opt.textContent = "#" + ord.id + " — " + ORDER_STEPS[ord.statusIndex].label;
        if (ord.id === activeId) opt.selected = true;
        selectEl.appendChild(opt);
      });
    }

    function renderOrder() {
      var ord = orders.find(function (o) { return o.id === activeId; }) || orders[0];
      activeId = ord.id;

      var idEl = document.getElementById("active-order-id");
      var timeEl = document.getElementById("active-pickup-time");
      var badgeEl = document.getElementById("active-status-badge");
      var stepperEl = document.getElementById("order-stepper");
      var msgEl = document.getElementById("order-status-message");
      var branchEl = document.getElementById("pickup-branch-text");
      var itemsListEl = document.getElementById("order-items-list");
      var subtotalEl = document.getElementById("order-subtotal");
      var taxEl = document.getElementById("order-tax");
      var totalEl = document.getElementById("order-total");
      var pointsEl = document.getElementById("order-points-earned");

      var stepInfo = ORDER_STEPS[ord.statusIndex] || ORDER_STEPS[0];
      if (idEl) idEl.textContent = "Order ID #" + ord.id;
      if (timeEl) timeEl.textContent = "Est. Pickup: " + ord.pickupTime;
      if (badgeEl) badgeEl.textContent = stepInfo.label;
      if (branchEl) branchEl.textContent = ord.branch;

      if (msgEl) {
        var messages = [
          "Your order has been received by our F-7 Markaz espresso bar.",
          "Our baristas are currently pulling your espresso shots and steaming milk.",
          "Your handcrafted order is ready on Pickup Shelf B!",
        ];
        msgEl.textContent = messages[ord.statusIndex] || messages[0];
      }

      if (stepperEl) {
        stepperEl.innerHTML = "";
        ORDER_STEPS.forEach(function (step, idx) {
          var div = document.createElement("div");
          var cls = "step-item";
          if (idx < ord.statusIndex) cls += " is-complete";
          else if (idx === ord.statusIndex) cls += " is-current";
          div.className = cls;
          div.innerHTML =
            '<div class="step-dot">' + (idx < ord.statusIndex ? "✓" : idx + 1) + "</div>" +
            '<div class="step-label">' + step.label + "</div>" +
            '<div class="step-sub">' + step.sub + "</div>";
          stepperEl.appendChild(div);
        });
      }

      var subtotal = 0;
      if (itemsListEl) {
        itemsListEl.innerHTML = "";
        ord.items.forEach(function (item) {
          var lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 1);
          subtotal += lineTotal;
          var li = document.createElement("li");
          li.className = "summary-row";
          li.innerHTML =
            "<span>" + item.qty + "× " + item.name + "</span>" +
            "<strong>" + formatPKR(lineTotal) + "</strong>";
          itemsListEl.appendChild(li);
        });
      }

      var tax = Math.round(subtotal * 0.16);
      var total = subtotal + tax;
      var earnedPts = Math.max(1, Math.floor(subtotal / 50));

      if (subtotalEl) subtotalEl.textContent = formatPKR(subtotal);
      if (taxEl) taxEl.textContent = formatPKR(tax);
      if (totalEl) totalEl.textContent = formatPKR(total);
      if (pointsEl) pointsEl.textContent = "+" + earnedPts + " Velvet Points";

      if (advanceBtn) {
        advanceBtn.disabled = ord.statusIndex >= ORDER_STEPS.length - 1;
      }
      renderSelect();
    }

    if (selectEl) {
      selectEl.addEventListener("change", function () {
        activeId = selectEl.value;
        renderOrder();
      });
    }

    if (lookupForm) {
      lookupForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var raw = (lookupInput ? lookupInput.value : "").trim().toUpperCase().replace(/^#/, "");
        if (!raw) return;
        var found = orders.find(function (o) { return o.id.toUpperCase() === raw; });
        if (found) {
          activeId = found.id;
          renderOrder();
          toast("Showing Order #" + found.id, "success");
        } else {
          toast("Order #" + raw + " not found on this device.", "error");
        }
      });
    }

    if (placeDemoBtn) {
      placeDemoBtn.addEventListener("click", function () {
        var nextNum = 105 + orders.length;
        var newOrder = {
          id: "VC-" + nextNum,
          pickupTime: "In 12 mins",
          branch: "F-7 Markaz Flagship — Express Counter (Shelf B)",
          statusIndex: 0,
          items: [
            { name: "Vanilla Velvet Cortado (Regular)", qty: 1, price: 620 },
            { name: "Espresso Sea-Salt Cookie", qty: 1, price: 320 },
          ],
        };
        orders.unshift(newOrder);
        saveOrders(orders);
        activeId = newOrder.id;
        renderOrder();
        toast("Placed Demo Order #" + newOrder.id, "success");
      });
    }

    if (advanceBtn) {
      advanceBtn.addEventListener("click", function () {
        var ord = orders.find(function (o) { return o.id === activeId; });
        if (!ord || ord.statusIndex >= ORDER_STEPS.length - 1) return;
        ord.statusIndex += 1;
        saveOrders(orders);
        renderOrder();
        toast("Order #" + ord.id + " updated to " + ORDER_STEPS[ord.statusIndex].label, "success");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        var ord = orders.find(function (o) { return o.id === activeId; });
        if (!ord) return;
        ord.statusIndex = 0;
        saveOrders(orders);
        renderOrder();
        toast("Order #" + ord.id + " reset to Received", "success");
      });
    }

    if (helpBtn && helpPanel) {
      helpBtn.addEventListener("click", function () {
        var hidden = helpPanel.classList.toggle("is-hidden");
        helpBtn.setAttribute("aria-expanded", String(!hidden));
      });
    }

    renderOrder();
  }

  /* ========================================================================
     2. Reward Hub Page
     ======================================================================== */
  function initRewardHub() {
    var app = document.getElementById("reward-hub-app");
    if (!app) return;

    var authBtn = document.getElementById("hub-auth-btn");
    var signinCard = document.getElementById("hub-signin-card");
    var signinForm = document.getElementById("hub-signin-form");
    var dashboard = document.getElementById("hub-dashboard");
    var collectBtn = document.getElementById("collect-stamp-btn");
    var resetBtn = document.getElementById("reset-demo-btn");

    var state = getRewards();

    function getTierInfo(pts) {
      var current = TIER_MILESTONES[0];
      var next = TIER_MILESTONES[1];
      for (var i = 0; i < TIER_MILESTONES.length; i += 1) {
        if (pts >= TIER_MILESTONES[i].min) {
          current = TIER_MILESTONES[i];
          next = TIER_MILESTONES[i + 1] || null;
        }
      }
      return { current: current, next: next };
    }

    function renderHub() {
      if (signinCard) signinCard.classList.toggle("is-hidden", state.signedIn);
      if (dashboard) dashboard.classList.toggle("is-hidden", !state.signedIn);
      if (authBtn) authBtn.textContent = state.signedIn ? "Sign Out" : "Sign In";
      if (!state.signedIn) return;

      var tierInfo = getTierInfo(state.points);
      var badgeEl = document.getElementById("member-tier-badge");
      var nameEl = document.getElementById("member-name");
      var hintEl = document.getElementById("tier-progress-hint");
      var ptsEl = document.getElementById("member-points");
      var fillEl = document.getElementById("tier-progress-fill");
      var stepperEl = document.getElementById("tier-stepper");
      var stampStatusEl = document.getElementById("stamp-status-text");
      var stampGridEl = document.getElementById("stamp-grid");
      var activityEl = document.getElementById("activity-list");

      if (badgeEl) badgeEl.textContent = "Velvet " + tierInfo.current.name + " Member";
      if (nameEl) nameEl.textContent = state.name;
      if (ptsEl) ptsEl.textContent = state.points + " Velvet Points";

      if (hintEl) {
        hintEl.textContent = tierInfo.next
          ? (tierInfo.next.min - state.points) + " pts away from " + tierInfo.next.name + " tier"
          : "Highest Velvet Black tier unlocked!";
      }

      if (fillEl) {
        var pct = tierInfo.next
          ? Math.min(100, Math.max(5, Math.round(((state.points - tierInfo.current.min) / (tierInfo.next.min - tierInfo.current.min)) * 100)))
          : 100;
        fillEl.style.width = pct + "%";
      }

      if (stepperEl) {
        stepperEl.innerHTML = "";
        TIER_MILESTONES.forEach(function (tier, idx) {
          var reached = state.points >= tier.min;
          var isCurrent = tier.name === tierInfo.current.name;
          var div = document.createElement("div");
          div.className = "step-item" + (isCurrent ? " is-current" : reached ? " is-complete" : "");
          div.innerHTML =
            '<div class="step-dot">' + (reached ? "★" : idx + 1) + "</div>" +
            '<div class="step-label">' + tier.name + "</div>" +
            '<div class="step-sub">' + tier.min + "+ pts</div>";
          stepperEl.appendChild(div);
        });
      }

      var remaining = Math.max(0, 8 - state.stamps);
      if (stampStatusEl) {
        stampStatusEl.textContent = remaining === 0
          ? "Free Drink Unlocked!"
          : remaining + " more cup" + (remaining === 1 ? "" : "s") + " = Free Drink!";
      }

      if (stampGridEl) {
        stampGridEl.innerHTML = "";
        for (var i = 1; i <= 8; i += 1) {
          var cup = document.createElement("div");
          var stamped = i <= state.stamps;
          cup.className = "stamp-cup" + (stamped ? " is-stamped" : "");
          cup.innerHTML = stamped ? "☕" : String(i);
          cup.setAttribute("aria-label", "Stamp " + i + (stamped ? " collected" : " empty"));
          stampGridEl.appendChild(cup);
        }
      }

      if (activityEl) {
        activityEl.innerHTML = "";
        state.activity.slice(0, 6).forEach(function (entry) {
          var li = document.createElement("li");
          li.className = "summary-row";
          li.innerHTML =
            "<span>" + entry.label + ' <small style="color:var(--muted);">(' + entry.date + ")</small></span>" +
            "<strong>" + entry.delta + "</strong>";
          activityEl.appendChild(li);
        });
      }
    }

    if (authBtn) {
      authBtn.addEventListener("click", function () {
        state.signedIn = !state.signedIn;
        saveRewards(state);
        renderHub();
      });
    }

    if (signinForm) {
      signinForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var emailInput = document.getElementById("hub-email");
        state.signedIn = true;
        if (emailInput && emailInput.value.trim()) {
          state.email = emailInput.value.trim();
        }
        saveRewards(state);
        renderHub();
        toast("Signed in to Velvet Rewards!", "success");
      });
    }

    if (collectBtn) {
      collectBtn.addEventListener("click", function () {
        state.points += 25;
        state.stamps += 1;
        if (state.stamps >= 8) {
          state.stamps = 0;
          state.vouchers.unshift({
            name: "8-Cup Free Drink Voucher",
            code: "CUP8FREE",
            date: "Unlocked Today",
          });
          state.activity.unshift({
            label: "8th Cup Bonus — Free Drink Voucher!",
            delta: "+25 pts",
            date: "Just now",
          });
          toast("8th cup reached! Free drink voucher added to My Vouchers.", "success");
        } else {
          state.activity.unshift({
            label: "Handcrafted Cup Stamp (" + state.stamps + "/8)",
            delta: "+25 pts",
            date: "Just now",
          });
          toast("+25 Velvet Points & 1 stamp collected!", "success");
        }
        saveRewards(state);
        renderHub();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state = JSON.parse(JSON.stringify(DEFAULT_REWARDS));
        saveRewards(state);
        renderHub();
        toast("Demo rewards data reset.", "success");
      });
    }

    renderHub();
  }

  /* ========================================================================
     3. Redeem Perks Page
     ======================================================================== */
  function initRedeemPerks() {
    var app = document.getElementById("redeem-perks-app");
    if (!app) return;

    var balancePill = document.getElementById("redeem-balance-pill");
    var authBtn = document.getElementById("redeem-auth-btn");
    var signinBox = document.getElementById("redeem-signin-box");
    var signinForm = document.getElementById("redeem-signin-form");
    var errorBox = document.getElementById("redeem-error-box");
    var errorText = document.getElementById("redeem-error-text");
    var dismissErrorBtn = document.getElementById("dismiss-error-btn");
    var unlockedBox = document.getElementById("voucher-unlocked-box");
    var unlockedName = document.getElementById("unlocked-perk-name");
    var unlockedCode = document.getElementById("unlocked-perk-code");
    var unlockedBalance = document.getElementById("unlocked-balance-text");
    var perksGrid = document.getElementById("perks-grid");
    var vouchersGrid = document.getElementById("my-vouchers-grid");
    var filterPills = Array.prototype.slice.call(document.querySelectorAll("[data-perk-filter]"));

    var state = getRewards();
    var activeFilter = "All";

    function renderHeaderState() {
      if (balancePill) {
        balancePill.textContent = state.signedIn
          ? "Balance: " + state.points + " pts"
          : "Signed Out";
      }
      if (authBtn) {
        authBtn.textContent = state.signedIn ? "Sign Out" : "Sign In";
      }
      if (signinBox) {
        signinBox.classList.toggle("is-hidden", state.signedIn);
      }
    }

    function renderPerks() {
      if (!perksGrid) return;
      perksGrid.innerHTML = "";
      var filtered = PERKS_CATALOG.filter(function (perk) {
        if (activeFilter === "All") return true;
        if (activeFilter === "Under 200") return perk.points < 200;
        return perk.category === activeFilter;
      });

      filtered.forEach(function (perk) {
        var card = document.createElement("article");
        card.className = "card";
        card.innerHTML =
          '<div class="card-header">' +
            '<span class="badge">' + perk.category + "</span>" +
            '<span class="badge badge--dark">' + perk.points + " pts</span>" +
          "</div>" +
          '<h3 class="card-title">' + perk.name + "</h3>" +
          "<p>" + perk.desc + "</p>" +
          '<div class="card-actions">' +
            '<button class="btn btn-primary btn-sm" type="button" data-redeem-id="' + perk.id + '">Redeem Perk</button>' +
          "</div>";
        perksGrid.appendChild(card);
      });
    }

    function renderVouchers() {
      if (!vouchersGrid) return;
      vouchersGrid.innerHTML = "";
      if (!state.vouchers.length) {
        vouchersGrid.innerHTML = '<div class="card card-static"><p>No redeemed vouchers yet. Pick a perk above!</p></div>';
        return;
      }
      state.vouchers.forEach(function (v) {
        var card = document.createElement("article");
        card.className = "card card-static";
        card.innerHTML =
          '<div class="card-header">' +
            '<span class="badge badge--success">' + v.date + "</span>" +
            '<span class="voucher-code">' + v.code + "</span>" +
          "</div>" +
          '<h3 class="card-title">' + v.name + "</h3>" +
          "<p>Present this code at the F-7 Markaz counter to claim your reward.</p>";
        vouchersGrid.appendChild(card);
      });
    }

    function redeemPerk(perkId) {
      if (errorBox) errorBox.classList.add("is-hidden");
      if (unlockedBox) unlockedBox.classList.add("is-hidden");

      if (!state.signedIn) {
        if (signinBox) {
          signinBox.classList.remove("is-hidden");
          signinBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        toast("Please sign in to redeem perks.", "error");
        return;
      }

      var perk = PERKS_CATALOG.find(function (p) { return p.id === perkId; });
      if (!perk) return;

      if (state.points < perk.points) {
        if (errorText) {
          errorText.textContent =
            "You need " + perk.points + " pts for " + perk.name + ", but your balance is " + state.points + " pts.";
        }
        if (errorBox) {
          errorBox.classList.remove("is-hidden");
          errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        toast("Insufficient Velvet Points.", "error");
        return;
      }

      state.points -= perk.points;
      state.vouchers.unshift({
        name: perk.name,
        code: perk.code,
        date: "Redeemed Today",
      });
      state.activity.unshift({
        label: "Redeemed: " + perk.name,
        delta: "-" + perk.points + " pts",
        date: "Just now",
      });
      saveRewards(state);

      if (unlockedName) unlockedName.textContent = perk.name;
      if (unlockedCode) unlockedCode.textContent = "Code: " + perk.code;
      if (unlockedBalance) unlockedBalance.textContent = "Balance: " + state.points + " pts saved to device";
      if (unlockedBox) {
        unlockedBox.classList.remove("is-hidden");
        unlockedBox.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      renderHeaderState();
      renderVouchers();
      toast("Redeemed " + perk.name + "!", "success");
    }

    if (perksGrid) {
      perksGrid.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-redeem-id]");
        if (btn) {
          redeemPerk(btn.getAttribute("data-redeem-id"));
        }
      });
    }

    filterPills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        activeFilter = pill.getAttribute("data-perk-filter") || "All";
        filterPills.forEach(function (p) {
          p.classList.toggle("is-active", p === pill);
        });
        renderPerks();
      });
    });

    if (authBtn) {
      authBtn.addEventListener("click", function () {
        state.signedIn = !state.signedIn;
        saveRewards(state);
        renderHeaderState();
      });
    }

    if (signinForm) {
      signinForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var emailInput = document.getElementById("redeem-email");
        state.signedIn = true;
        if (emailInput && emailInput.value.trim()) {
          state.email = emailInput.value.trim();
        }
        saveRewards(state);
        renderHeaderState();
        toast("Signed in! You can now redeem perks.", "success");
      });
    }

    if (dismissErrorBtn && errorBox) {
      dismissErrorBtn.addEventListener("click", function () {
        errorBox.classList.add("is-hidden");
      });
    }

    renderHeaderState();
    renderPerks();
    renderVouchers();
  }

  function init() {
    initOrderTracking();
    initRewardHub();
    initRedeemPerks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
