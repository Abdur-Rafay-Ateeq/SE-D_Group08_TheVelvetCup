/**
 * The Velvet Cup — Our Story Page Interactive Module
 * Handles:
 *  1. Dynamic years-of-craft counter (new Date().getFullYear() - 2021)
 *  2. Interactive Bean Origins Explorer (Ethiopia Yirgacheffe, Colombia Huila, Sumatra Mandheling)
 *  3. Dynamic Craftspeople team cards (Hamza Tariq, Ayesha Noor, Zainab Malik)
 *  4. localStorage persistence for preferred Bean Origin & shared Bag state
 *  5. Responsive mobile navigation menu & accessible Bag modal
 */

(function () {
  "use strict";

  const FOUNDING_YEAR = 2021;

  const STORAGE_KEYS = {
    PREFERRED_ORIGIN: "velvetCup_preferredOrigin",
    BAG_COUNT: "velvetCup_bagCount",
    BAG_ITEMS: "velvetCup_bagItems"
  };

  const BEAN_ORIGINS = [
    {
      id: "ethiopia-yirgacheffe",
      name: "Ethiopia Yirgacheffe",
      region: "East Africa · Gedeb & Yirgacheffe",
      roastLevel: "Light-Medium Roast",
      altitude: "1,950 – 2,200 m",
      processMethod: "Washed Sun-Dried",
      tastingNotes: ["Jasmine", "Cocoa", "Velvet Crema"],
      story:
        "Grown on misty highland terraces in southern Ethiopia, our washed Yirgacheffe lot brings fragrant white jasmine aromatics balanced by delicate dark cocoa and a signature velvet crema.",
      brewNote: "Recommended brew: Hand-poured V60 or double ristretto Velvet Latte."
    },
    {
      id: "colombia-huila",
      name: "Colombia Huila",
      region: "South America · San Agustín, Huila",
      roastLevel: "Medium Roast",
      altitude: "1,700 – 1,900 m",
      processMethod: "Washed & Honey-Finished",
      tastingNotes: ["Caramel", "Toasted Almond", "Velvet Crema"],
      story:
        "Cultivated on volcanic Andean slopes by family-run farms, our Huila harvest pairs caramelized panela sweetness with roasted almond richness and silky espresso texture.",
      brewNote: "Recommended brew: Pulled at 93°C for flat whites, cortados, and House Espresso."
    },
    {
      id: "sumatra-mandheling",
      name: "Sumatra Mandheling",
      region: "Southeast Asia · Aceh Highlands",
      roastLevel: "Medium-Dark Roast",
      altitude: "1,200 – 1,500 m",
      processMethod: "Wet-Hulled (Giling Basah)",
      tastingNotes: ["Dark Cocoa", "Warm Spice", "Velvet Crema"],
      story:
        "Harvested in northern Sumatra and traditionally wet-hulled for full syrupy body, Mandheling anchors our spiced mochas and 18-hour cold steep with deep cocoa warmth.",
      brewNote: "Recommended brew: 18-hour Gold Cold Brew or stone-ground Spiced Mocha."
    }
  ];

  const CRAFTSPEOPLE = [
    {
      id: "hamza-tariq",
      name: "Hamza Tariq",
      role: "Head Roaster",
      image: "../assets/img/team-hamza-tariq.jpg",
      alt: "Head Roaster Hamza Tariq in a dark espresso canvas apron inspecting freshly roasted coffee beans in a brass sample scoop beside our drum roaster",
      bio: "Leads Tuesday small-batch drum roasting in F-7 Markaz, calibrating roast curves for clarity, sweetness, and zero harsh bitterness.",
      signature: "House Velvet Blend & Yirgacheffe Curve"
    },
    {
      id: "ayesha-noor",
      name: "Ayesha Noor",
      role: "Lead Barista",
      image: "../assets/img/team-ayesha-noor.jpg",
      alt: "Lead Barista Ayesha Noor pouring silky rosetta microfoam art from a brushed brass pitcher into a dark ceramic espresso cup",
      bio: "Calibrates daily 93°C espresso extractions, mentors our baristas in milk micro-texturing, and hosts Friday Velvet Tasting Club cuppings.",
      signature: "Velvet Latte & 18-Hour Gold Cold Brew"
    },
    {
      id: "zainab-malik",
      name: "Zainab Malik",
      role: "Pastry Chef",
      image: "../assets/img/team-zainab-malik.jpg",
      alt: "Pastry Chef Zainab Malik in a warm parchment linen apron arranging flaky butter croissants and dark chocolate cardamom pastries on ceramic platters",
      bio: "Bakes laminated French-butter viennoiserie and spiced cocoa pastries at 7:30 AM daily, designed to pair with single-origin pours.",
      signature: "Cardamom Butter Knot & Pistachio Croissant"
    }
  ];

  let activeOriginId = BEAN_ORIGINS[0].id;
  let bagItems = [];
  let bagCount = 0;
  let lastFocusedElement = null;
  let toastTimer = null;

  const el = {
    mobileMenuToggle: document.getElementById("mobileMenuToggle"),
    mobileNavMenu: document.getElementById("mobileNavMenu"),
    mobileJoinBtn: document.getElementById("mobileJoinBtn"),
    bagButton: document.getElementById("bagButton"),
    bagCountBadge: document.getElementById("bagCountBadge"),

    // Heritage Counter
    yearsOfCraftStat: document.getElementById("yearsOfCraftStat"),
    heroYearsText: document.getElementById("heroYearsText"),

    // Bean Origins Explorer
    originSelectorGroup: document.getElementById("originSelectorGroup"),
    originRegionBadge: document.getElementById("originRegionBadge"),
    originTitle: document.getElementById("originTitle"),
    originStory: document.getElementById("originStory"),
    originRoastLevel: document.getElementById("originRoastLevel"),
    originAltitude: document.getElementById("originAltitude"),
    originProcessMethod: document.getElementById("originProcessMethod"),
    originTastingLine: document.getElementById("originTastingLine"),
    originTastingTags: document.getElementById("originTastingTags"),
    originBrewNote: document.getElementById("originBrewNote"),

    // Craftspeople Grid
    craftspeopleGrid: document.getElementById("craftspeopleGrid"),

    // Bag Modal
    bagBackdrop: document.getElementById("bagModalBackdrop"),
    bagModal: document.getElementById("bagModal"),
    bagEmptyState: document.getElementById("bagEmptyState"),
    bagItemsList: document.getElementById("bagItemsList"),
    bagSubtotalPrice: document.getElementById("bagSubtotalPrice"),
    closeBagModal: document.getElementById("closeBagModal"),
    clearBagBtn: document.getElementById("clearBagBtn"),
    doneBagBtn: document.getElementById("doneBagBtn"),

    toast: document.getElementById("vcToast")
  };

  /* ------------------------------------------------------------------------
     Utilities & Storage Helpers
     ------------------------------------------------------------------------ */
  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage quota or privacy restrictions gracefully
    }
  }

  function formatCurrency(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-PK");
  }

  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.hidden = true;
    }, 3000);
  }

  function getFocusableElements(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function trapFocus(modalEl, event) {
    if (event.key !== "Tab") return;
    const focusables = getFocusableElements(modalEl);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     1. Heritage Years of Craft Dynamic Counter
     ------------------------------------------------------------------------ */
  function updateYearsOfCraft() {
    const years = Math.max(1, new Date().getFullYear() - FOUNDING_YEAR);
    if (el.yearsOfCraftStat) {
      el.yearsOfCraftStat.textContent = String(years);
    }
    if (el.heroYearsText) {
      el.heroYearsText.textContent = years + (years === 1 ? " year" : " years");
    }
  }

  /* ------------------------------------------------------------------------
     2. Interactive Bean Origins Explorer + localStorage Persistence
     ------------------------------------------------------------------------ */
  function loadPreferredOrigin() {
    const savedId = safeStorageGet(STORAGE_KEYS.PREFERRED_ORIGIN);
    if (!savedId) return;
    const exists = BEAN_ORIGINS.some(function (origin) {
      return origin.id === savedId;
    });
    if (exists) {
      activeOriginId = savedId;
    }
  }

  function renderOriginSelector() {
    if (!el.originSelectorGroup) return;
    el.originSelectorGroup.textContent = "";

    BEAN_ORIGINS.forEach(function (origin, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vc-filter-pill";
      btn.setAttribute("data-origin-id", origin.id);
      btn.setAttribute("aria-pressed", String(origin.id === activeOriginId));
      btn.textContent = origin.name;

      btn.addEventListener("click", function () {
        selectOrigin(origin.id, true);
      });

      btn.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const dir = event.key === "ArrowRight" ? 1 : -1;
        const nextIndex = (index + dir + BEAN_ORIGINS.length) % BEAN_ORIGINS.length;
        const nextOrigin = BEAN_ORIGINS[nextIndex];
        selectOrigin(nextOrigin.id, true);
        const nextBtn = el.originSelectorGroup.querySelector(
          '[data-origin-id="' + nextOrigin.id + '"]'
        );
        if (nextBtn) nextBtn.focus();
      });

      el.originSelectorGroup.appendChild(btn);
    });
  }

  function syncOriginPills() {
    if (!el.originSelectorGroup) return;
    const pills = el.originSelectorGroup.querySelectorAll(".vc-filter-pill");
    pills.forEach(function (pill) {
      const pillId = pill.getAttribute("data-origin-id");
      pill.setAttribute("aria-pressed", String(pillId === activeOriginId));
    });
  }

  function renderOriginDetails(origin) {
    if (!origin) return;
    if (el.originRegionBadge) el.originRegionBadge.textContent = origin.region;
    if (el.originTitle) el.originTitle.textContent = origin.name;
    if (el.originStory) el.originStory.textContent = origin.story;
    if (el.originRoastLevel) el.originRoastLevel.textContent = origin.roastLevel;
    if (el.originAltitude) el.originAltitude.textContent = origin.altitude;
    if (el.originProcessMethod) el.originProcessMethod.textContent = origin.processMethod;
    if (el.originTastingLine) {
      el.originTastingLine.textContent = origin.tastingNotes.join(" · ");
    }
    if (el.originBrewNote) el.originBrewNote.textContent = origin.brewNote;

    if (el.originTastingTags) {
      el.originTastingTags.textContent = "";
      origin.tastingNotes.forEach(function (note) {
        const li = document.createElement("li");
        li.className = "vc-tag";
        li.textContent = note;
        el.originTastingTags.appendChild(li);
      });
    }
  }

  function selectOrigin(originId, announce) {
    const selected = BEAN_ORIGINS.find(function (origin) {
      return origin.id === originId;
    });
    if (!selected) return;

    activeOriginId = selected.id;
    safeStorageSet(STORAGE_KEYS.PREFERRED_ORIGIN, activeOriginId);
    syncOriginPills();
    renderOriginDetails(selected);

    if (announce) {
      showToast("Saved " + selected.name + " as your preferred origin.");
    }
  }

  /* ------------------------------------------------------------------------
     3. Meet Our Craftspeople Dynamic Rendering
     ------------------------------------------------------------------------ */
  function renderCraftspeople() {
    if (!el.craftspeopleGrid) return;
    el.craftspeopleGrid.textContent = "";

    CRAFTSPEOPLE.forEach(function (member) {
      const col = document.createElement("div");
      col.className = "col-12 col-md-6 col-lg-4";

      const card = document.createElement("article");
      card.className = "vc-team-card";

      const media = document.createElement("div");
      media.className = "vc-team-media";

      const img = document.createElement("img");
      img.src = member.image;
      img.alt = member.alt;
      img.loading = "lazy";

      const roleBadge = document.createElement("span");
      roleBadge.className = "vc-team-role-badge";
      roleBadge.textContent = member.role;

      media.appendChild(img);
      media.appendChild(roleBadge);

      const body = document.createElement("div");
      body.className = "vc-team-body";

      const nameHeading = document.createElement("h3");
      nameHeading.className = "vc-team-name";
      nameHeading.textContent = member.name;

      const bio = document.createElement("p");
      bio.className = "vc-team-bio";
      bio.textContent = member.bio;

      const sigWrap = document.createElement("div");
      sigWrap.className = "vc-team-signature";

      const sigLabel = document.createElement("span");
      sigLabel.className = "vc-team-signature-label";
      sigLabel.textContent = "Signature Creation";

      const sigVal = document.createElement("span");
      sigVal.className = "vc-team-signature-value";
      sigVal.textContent = member.signature;

      sigWrap.appendChild(sigLabel);
      sigWrap.appendChild(sigVal);

      body.appendChild(nameHeading);
      body.appendChild(bio);
      body.appendChild(sigWrap);

      card.appendChild(media);
      card.appendChild(body);
      col.appendChild(card);

      el.craftspeopleGrid.appendChild(col);
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation
     ------------------------------------------------------------------------ */
  function setMobileMenuOpen(open) {
    if (!el.mobileMenuToggle || !el.mobileNavMenu) return;
    el.mobileMenuToggle.setAttribute("aria-expanded", String(open));
    el.mobileNavMenu.hidden = !open;
    el.mobileNavMenu.classList.toggle("is-open", open);
  }

  function initMobileMenu() {
    if (!el.mobileMenuToggle || !el.mobileNavMenu) return;

    el.mobileMenuToggle.addEventListener("click", function () {
      const isExpanded = el.mobileMenuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isExpanded);
    });

    el.mobileNavMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileMenuOpen(false);
      });
    });

    if (el.mobileJoinBtn) {
      el.mobileJoinBtn.addEventListener("click", function () {
        setMobileMenuOpen(false);
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Shared Bag Persistence & Bag Modal
     ------------------------------------------------------------------------ */
  function loadBagState() {
    const rawItems = safeStorageGet(STORAGE_KEYS.BAG_ITEMS);
    const rawCount = safeStorageGet(STORAGE_KEYS.BAG_COUNT);

    if (rawItems) {
      try {
        const parsed = JSON.parse(rawItems);
        if (Array.isArray(parsed)) {
          bagItems = parsed;
        }
      } catch (_) {
        bagItems = [];
      }
    }

    const parsedCount = parseInt(rawCount || "0", 10);
    if (bagItems.length > 0) {
      bagCount = bagItems.length;
    } else if (!Number.isNaN(parsedCount) && parsedCount >= 0) {
      bagCount = parsedCount;
    } else {
      bagCount = 0;
    }

    syncBagUI();
  }

  function saveBagState() {
    safeStorageSet(STORAGE_KEYS.BAG_COUNT, String(bagCount));
    safeStorageSet(STORAGE_KEYS.BAG_ITEMS, JSON.stringify(bagItems));
  }

  function syncBagUI() {
    if (el.bagCountBadge) {
      el.bagCountBadge.textContent = String(bagCount);
    }
    if (el.bagButton) {
      el.bagButton.setAttribute(
        "aria-label",
        "View bag, " + bagCount + (bagCount === 1 ? " item" : " items")
      );
    }
  }

  function renderBagModalContents() {
    if (!el.bagItemsList) return;
    el.bagItemsList.textContent = "";
    let subtotal = 0;

    if (bagItems.length === 0) {
      el.bagEmptyState.hidden = false;
      el.bagSubtotalPrice.textContent = formatCurrency(0);
      el.clearBagBtn.disabled = bagCount === 0;
      return;
    }

    el.bagEmptyState.hidden = true;
    el.clearBagBtn.disabled = false;

    bagItems.forEach(function (item) {
      subtotal += Number(item.totalPrice) || 0;
      const li = document.createElement("li");
      li.className = "vc-bag-item";

      const info = document.createElement("div");
      const title = document.createElement("p");
      title.className = "vc-bag-item-title";
      title.textContent = item.name;

      const meta = document.createElement("p");
      meta.className = "vc-bag-item-meta";
      meta.textContent = item.sizeLabel + " · " + item.milkLabel;

      info.appendChild(title);
      info.appendChild(meta);

      const price = document.createElement("span");
      price.className = "vc-bag-item-price";
      price.textContent = formatCurrency(item.totalPrice);

      li.appendChild(info);
      li.appendChild(price);
      el.bagItemsList.appendChild(li);
    });

    el.bagSubtotalPrice.textContent = formatCurrency(subtotal);
  }

  function openBagModal() {
    lastFocusedElement = el.bagButton;
    renderBagModalContents();
    el.bagBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    el.closeBagModal.focus();
  }

  function closeBagModal() {
    if (!el.bagBackdrop || el.bagBackdrop.hidden) return;
    el.bagBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function initBagModal() {
    if (!el.bagButton || !el.bagBackdrop) return;

    el.bagButton.addEventListener("click", openBagModal);
    el.closeBagModal.addEventListener("click", closeBagModal);
    el.doneBagBtn.addEventListener("click", closeBagModal);
    el.bagBackdrop.addEventListener("click", function (event) {
      if (event.target === el.bagBackdrop) {
        closeBagModal();
      }
    });
    el.bagModal.addEventListener("keydown", function (event) {
      trapFocus(el.bagModal, event);
    });
    el.clearBagBtn.addEventListener("click", function () {
      bagItems = [];
      bagCount = 0;
      saveBagState();
      syncBagUI();
      renderBagModalContents();
      showToast("Tasting bag cleared.");
    });
  }

  function initGlobalEscapeHandler() {
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;

      if (el.bagBackdrop && !el.bagBackdrop.hidden) {
        closeBagModal();
      } else if (el.mobileMenuToggle && el.mobileMenuToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenuOpen(false);
        el.mobileMenuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    updateYearsOfCraft();
    initMobileMenu();
    loadBagState();
    initBagModal();
    initGlobalEscapeHandler();

    loadPreferredOrigin();
    renderOriginSelector();
    selectOrigin(activeOriginId, false);
    renderCraftspeople();
  });
})();
