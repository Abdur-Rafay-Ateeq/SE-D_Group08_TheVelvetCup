/**
 * The Velvet Cup — Home Page Interactive Module
 * Handles:
 *  1. Live Islamabad (PKT, UTC+5) Open/Closed Status Pill
 *  2. Dynamic Signature Pours rendering + Customize Modal with live pricing
 *  3. Bag state & count persistence in localStorage + Bag Summary Modal
 *  4. Velvet Tasting Club validation (aria-live="polite") & VIP Pass persistence
 *  5. Responsive mobile navigation menu & accessible Escape/focus management
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    BAG_COUNT: "velvetCup_bagCount",
    BAG_ITEMS: "velvetCup_bagItems",
    VIP_PASS: "velvetCup_vipMemberPass"
  };

  const SIGNATURE_POURS = [
    {
      id: "velvet-latte",
      name: "Velvet Latte",
      basePrice: 850,
      origin: "House Signature",
      image: "assets/img/velvet-latte.jpg",
      alt: "Warm ivory ceramic cup of Velvet Latte topped with silky rosetta microfoam art on dark espresso wood beside a brass spoon",
      description: "Double ristretto of our House Velvet Blend folded into micro-textured steamed milk with browned caramel undertones.",
      tags: ["Silky Microfoam", "Double Ristretto", "Caramel Finish"],
      craftNote: "Pulled at 93°C"
    },
    {
      id: "gold-cold-brew",
      name: "Gold Cold Brew",
      basePrice: 790,
      origin: "18-Hour Steep",
      image: "assets/img/gold-cold-brew.jpg",
      alt: "Tall faceted crystal glass of Gold Cold Brew over clear artisanal ice with a cascading golden honey-amber swirl",
      description: "Slow-steeped Ethiopian single-origin cold brew poured over hand-cut ice and finished with golden wildflower honey crema.",
      tags: ["18-Hr Cold Steep", "Wildflower Honey", "Crisp Citrus"],
      craftNote: "Zero bitterness"
    },
    {
      id: "spiced-mocha",
      name: "Spiced Mocha",
      basePrice: 920,
      origin: "Single-Origin Cocoa",
      image: "assets/img/spiced-mocha.jpg",
      alt: "Warm porcelain cup of Spiced Mocha dusted with dark Belgian cocoa alongside Ceylon cinnamon and star anise",
      description: "70% dark Belgian chocolate melted into rich espresso, infused with toasted cardamom, Ceylon cinnamon, and velvet foam.",
      tags: ["70% Dark Cocoa", "Ceylon Cinnamon", "Cardamom Hint"],
      craftNote: "Stone-ground spice"
    }
  ];

  const SIZE_OPTIONS = [
    { id: "regular", label: "Regular (8 oz)", delta: 0 },
    { id: "large", label: "Large (12 oz)", delta: 150 },
    { id: "grande", label: "Velvet Grande (16 oz)", delta: 250 }
  ];

  const MILK_OPTIONS = [
    { id: "whole", label: "Whole Farm Milk", delta: 0 },
    { id: "oat", label: "Oat Barista", delta: 120 },
    { id: "almond", label: "Roasted Almond", delta: 120 },
    { id: "black", label: "No Milk / Black", delta: 0 }
  ];

  // State
  let bagItems = [];
  let bagCount = 0;
  let activeDrink = null;
  let lastFocusedElement = null;
  let toastTimer = null;

  // DOM References
  const el = {
    mobileMenuToggle: document.getElementById("mobileMenuToggle"),
    mobileNavMenu: document.getElementById("mobileNavMenu"),
    mobileJoinBtn: document.getElementById("mobileJoinBtn"),
    liveStatusDot: document.getElementById("liveStatusDot"),
    liveStatusText: document.getElementById("liveStatusText"),
    signaturePoursGrid: document.getElementById("signaturePoursGrid"),
    bagButton: document.getElementById("bagButton"),
    bagCountBadge: document.getElementById("bagCountBadge"),

    // Customize Modal
    customizeBackdrop: document.getElementById("customizeModalBackdrop"),
    customizeModal: document.getElementById("customizeModal"),
    customizeTitle: document.getElementById("customizeModalTitle"),
    customizeDesc: document.getElementById("customizeModalDesc"),
    customizeForm: document.getElementById("customizeForm"),
    sizeOptionsGrid: document.getElementById("sizeOptionsGrid"),
    milkOptionsGrid: document.getElementById("milkOptionsGrid"),
    customizeTotalPrice: document.getElementById("customizeTotalPrice"),
    closeCustomizeModal: document.getElementById("closeCustomizeModal"),
    cancelCustomizeBtn: document.getElementById("cancelCustomizeBtn"),

    // Bag Modal
    bagBackdrop: document.getElementById("bagModalBackdrop"),
    bagModal: document.getElementById("bagModal"),
    bagEmptyState: document.getElementById("bagEmptyState"),
    bagItemsList: document.getElementById("bagItemsList"),
    bagSubtotalPrice: document.getElementById("bagSubtotalPrice"),
    closeBagModal: document.getElementById("closeBagModal"),
    clearBagBtn: document.getElementById("clearBagBtn"),
    doneBagBtn: document.getElementById("doneBagBtn"),

    // Tasting Club Form & VIP Pass
    tastingClubForm: document.getElementById("tastingClubForm"),
    fullNameInput: document.getElementById("clubFullName"),
    emailInput: document.getElementById("clubEmail"),
    roastSelect: document.getElementById("clubRoast"),
    fullNameError: document.getElementById("fullNameError"),
    emailError: document.getElementById("emailError"),
    roastError: document.getElementById("roastError"),
    vipPassContainer: document.getElementById("vipPassContainer"),
    vipSummaryLine: document.getElementById("vipSummaryLine"),
    vipMemberName: document.getElementById("vipMemberName"),
    vipSelectedRoast: document.getElementById("vipSelectedRoast"),
    vipEmailCaption: document.getElementById("vipEmailCaption"),
    resetPassBtn: document.getElementById("resetPassBtn"),

    toast: document.getElementById("vcToast")
  };

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */
  function formatCurrency(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-PK");
  }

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
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function safeStorageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_) {
      // Ignore storage errors gracefully
    }
  }

  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.hidden = true;
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     1. Live Islamabad (PKT) Open/Closed Status Pill
     ------------------------------------------------------------------------ */
  function getIslamabadHourMinute() {
    const now = new Date();
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Karachi",
        hour: "numeric",
        minute: "numeric",
        hour12: false
      }).formatToParts(now);

      const hourPart = parts.find(function (p) { return p.type === "hour"; });
      const minutePart = parts.find(function (p) { return p.type === "minute"; });
      const hour = parseInt(hourPart ? hourPart.value : "0", 10) % 24;
      const minute = parseInt(minutePart ? minutePart.value : "0", 10);
      return { hour: hour, minute: minute };
    } catch (_) {
      // Fallback: UTC + 5 hours for PKT
      const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
      const pktMinutes = (utcMinutes + 5 * 60) % (24 * 60);
      return {
        hour: Math.floor(pktMinutes / 60),
        minute: pktMinutes % 60
      };
    }
  }

  function updateLiveStatusBadge() {
    if (!el.liveStatusDot || !el.liveStatusText) return;
    const pkt = getIslamabadHourMinute();
    const isOpen = pkt.hour >= 8 && pkt.hour < 23;

    el.liveStatusDot.classList.toggle("is-open", isOpen);
    el.liveStatusDot.classList.toggle("is-closed", !isOpen);
    el.liveStatusText.textContent = isOpen
      ? "OPEN NOW · 8 AM – 11 PM"
      : "CLOSED · Opens 8 AM";
  }

  /* ------------------------------------------------------------------------
     2. Responsive Mobile Navigation Menu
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

    const mobileLinks = el.mobileNavMenu.querySelectorAll("a");
    mobileLinks.forEach(function (link) {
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
     3. Signature Pours Rendering & Customize Modal
     ------------------------------------------------------------------------ */
  function renderSignaturePours() {
    if (!el.signaturePoursGrid) return;
    el.signaturePoursGrid.textContent = "";

    SIGNATURE_POURS.forEach(function (drink) {
      const col = document.createElement("div");
      col.className = "col-md-6 col-lg-4";

      const card = document.createElement("article");
      card.className = "vc-pour-card";

      const media = document.createElement("div");
      media.className = "vc-pour-media";

      const img = document.createElement("img");
      img.src = drink.image;
      img.alt = drink.alt;
      img.loading = "lazy";

      const originBadge = document.createElement("span");
      originBadge.className = "vc-pour-origin";
      originBadge.textContent = drink.origin;

      media.appendChild(img);
      media.appendChild(originBadge);

      const body = document.createElement("div");
      body.className = "vc-pour-body";

      const header = document.createElement("div");
      header.className = "vc-pour-header";

      const title = document.createElement("h3");
      title.className = "vc-pour-name";
      title.textContent = drink.name;

      const price = document.createElement("span");
      price.className = "vc-pour-price";
      price.textContent = formatCurrency(drink.basePrice);

      header.appendChild(title);
      header.appendChild(price);

      const desc = document.createElement("p");
      desc.className = "vc-pour-desc";
      desc.textContent = drink.description;

      const tagList = document.createElement("ul");
      tagList.className = "vc-tag-list";
      tagList.setAttribute("aria-label", drink.name + " tasting notes");

      drink.tags.forEach(function (tagText) {
        const li = document.createElement("li");
        li.className = "vc-tag";
        li.textContent = tagText;
        tagList.appendChild(li);
      });

      const footer = document.createElement("div");
      footer.className = "vc-pour-footer";

      const craftNote = document.createElement("span");
      craftNote.className = "vc-pour-craft-note";
      craftNote.textContent = drink.craftNote;

      const customizeBtn = document.createElement("button");
      customizeBtn.type = "button";
      customizeBtn.className = "vc-btn vc-btn-espresso vc-btn-sm";
      customizeBtn.textContent = "Customize";
      customizeBtn.setAttribute("aria-label", "Customize " + drink.name);
      customizeBtn.addEventListener("click", function (event) {
        openCustomizeModal(drink, event.currentTarget);
      });

      footer.appendChild(craftNote);
      footer.appendChild(customizeBtn);

      body.appendChild(header);
      body.appendChild(desc);
      body.appendChild(tagList);
      body.appendChild(footer);

      card.appendChild(media);
      card.appendChild(body);
      col.appendChild(card);

      el.signaturePoursGrid.appendChild(col);
    });
  }

  function renderOptionRadios(container, groupName, options, defaultId) {
    container.textContent = "";

    options.forEach(function (opt) {
      const wrapper = document.createElement("div");
      wrapper.className = "vc-option-card";

      const inputId = groupName + "-" + opt.id;
      const input = document.createElement("input");
      input.type = "radio";
      input.name = groupName;
      input.id = inputId;
      input.value = opt.id;
      input.className = "vc-option-input";
      input.checked = opt.id === defaultId;
      input.addEventListener("change", updateCustomizeTotalPrice);

      const label = document.createElement("label");
      label.htmlFor = inputId;
      label.className = "vc-option-label";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = opt.label;

      const deltaSpan = document.createElement("span");
      deltaSpan.className = "vc-option-delta";
      deltaSpan.textContent = opt.delta > 0 ? "+Rs. " + opt.delta : "Included";

      label.appendChild(nameSpan);
      label.appendChild(deltaSpan);
      wrapper.appendChild(input);
      wrapper.appendChild(label);
      container.appendChild(wrapper);
    });
  }

  function getSelectedOption(groupName, options) {
    const checked = el.customizeForm.querySelector('input[name="' + groupName + '"]:checked');
    const selectedId = checked ? checked.value : options[0].id;
    return options.find(function (opt) { return opt.id === selectedId; }) || options[0];
  }

  function updateCustomizeTotalPrice() {
    if (!activeDrink) return;
    const size = getSelectedOption("cupSize", SIZE_OPTIONS);
    const milk = getSelectedOption("milkType", MILK_OPTIONS);
    const total = activeDrink.basePrice + size.delta + milk.delta;
    el.customizeTotalPrice.textContent = formatCurrency(total);
  }

  function getFocusableElements(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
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

  function openCustomizeModal(drink, triggerEl) {
    activeDrink = drink;
    lastFocusedElement = triggerEl || document.activeElement;

    el.customizeTitle.textContent = drink.name;
    el.customizeDesc.textContent = drink.description + " Base price: " + formatCurrency(drink.basePrice) + ".";

    const defaultMilk = drink.id === "gold-cold-brew" ? "black" : "whole";
    renderOptionRadios(el.sizeOptionsGrid, "cupSize", SIZE_OPTIONS, "regular");
    renderOptionRadios(el.milkOptionsGrid, "milkType", MILK_OPTIONS, defaultMilk);
    updateCustomizeTotalPrice();

    el.customizeBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    el.closeCustomizeModal.focus();
  }

  function closeCustomizeModal() {
    if (el.customizeBackdrop.hidden) return;
    el.customizeBackdrop.hidden = true;
    document.body.style.overflow = "";
    activeDrink = null;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  /* ------------------------------------------------------------------------
     4. Bag Persistence & Bag Modal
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

  function addItemToBag(item) {
    bagItems.push(item);
    bagCount = bagItems.length;
    saveBagState();
    syncBagUI();
  }

  function renderBagModalContents() {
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
    if (el.bagBackdrop.hidden) return;
    el.bagBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function initModals() {
    // Customize modal submission
    el.customizeForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!activeDrink) return;

      const size = getSelectedOption("cupSize", SIZE_OPTIONS);
      const milk = getSelectedOption("milkType", MILK_OPTIONS);
      const totalPrice = activeDrink.basePrice + size.delta + milk.delta;

      addItemToBag({
        id: activeDrink.id,
        name: activeDrink.name,
        sizeLabel: size.label,
        milkLabel: milk.label,
        totalPrice: totalPrice
      });

      const drinkTitle = activeDrink.name;
      closeCustomizeModal();
      showToast("Added " + drinkTitle + " (" + size.label + ") to your bag.");
    });

    el.closeCustomizeModal.addEventListener("click", closeCustomizeModal);
    el.cancelCustomizeBtn.addEventListener("click", closeCustomizeModal);
    el.customizeBackdrop.addEventListener("click", function (event) {
      if (event.target === el.customizeBackdrop) {
        closeCustomizeModal();
      }
    });
    el.customizeModal.addEventListener("keydown", function (event) {
      trapFocus(el.customizeModal, event);
    });

    // Bag modal listeners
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

    // Global Escape key handler for modals and mobile menu
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (!el.customizeBackdrop.hidden) {
        closeCustomizeModal();
      } else if (!el.bagBackdrop.hidden) {
        closeBagModal();
      } else if (el.mobileMenuToggle && el.mobileMenuToggle.getAttribute("aria-expanded") === "true") {
        setMobileMenuOpen(false);
        el.mobileMenuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Velvet Tasting Club Form Validation & VIP Pass Persistence
     ------------------------------------------------------------------------ */
  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      return false;
    }
    inputEl.removeAttribute("aria-invalid");
    errorEl.textContent = "";
    return true;
  }

  function validateFullName() {
    const value = el.fullNameInput.value.trim();
    if (!value) {
      return setFieldError(el.fullNameInput, el.fullNameError, "Please enter your full name.");
    }
    if (value.length < 2) {
      return setFieldError(el.fullNameInput, el.fullNameError, "Full name must be at least 2 characters.");
    }
    if (!/^[\p{L}\s.'-]+$/u.test(value)) {
      return setFieldError(el.fullNameInput, el.fullNameError, "Please use letters, spaces, hyphens, or apostrophes only.");
    }
    return setFieldError(el.fullNameInput, el.fullNameError, "");
  }

  function validateEmail() {
    const value = el.emailInput.value.trim();
    if (!value) {
      return setFieldError(el.emailInput, el.emailError, "Please enter your email address.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return setFieldError(el.emailInput, el.emailError, "Please enter a valid email address (e.g., name@domain.com).");
    }
    return setFieldError(el.emailInput, el.emailError, "");
  }

  function validateRoast() {
    const value = el.roastSelect.value;
    if (!value) {
      return setFieldError(el.roastSelect, el.roastError, "Please choose your favourite roast.");
    }
    return setFieldError(el.roastSelect, el.roastError, "");
  }

  function renderVipPass(passData) {
    el.vipMemberName.textContent = passData.fullName;
    el.vipSelectedRoast.textContent = passData.roast;
    el.vipSummaryLine.textContent =
      passData.fullName + " · Code: " + passData.code + " · " + passData.roast + " · Saved to Device";
    el.vipEmailCaption.textContent = "Registered email: " + passData.email;

    el.tastingClubForm.hidden = true;
    el.vipPassContainer.hidden = false;
  }

  function showClubForm() {
    el.vipPassContainer.hidden = true;
    el.tastingClubForm.hidden = false;
  }

  function loadVipPass() {
    const raw = safeStorageGet(STORAGE_KEYS.VIP_PASS);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.fullName && parsed.roast && parsed.code) {
        renderVipPass(parsed);
      }
    } catch (_) {
      safeStorageRemove(STORAGE_KEYS.VIP_PASS);
    }
  }

  function initTastingClubForm() {
    if (!el.tastingClubForm) return;

    // Live validation listeners
    el.fullNameInput.addEventListener("input", validateFullName);
    el.fullNameInput.addEventListener("blur", validateFullName);

    el.emailInput.addEventListener("input", validateEmail);
    el.emailInput.addEventListener("blur", validateEmail);

    el.roastSelect.addEventListener("change", validateRoast);
    el.roastSelect.addEventListener("blur", validateRoast);

    el.tastingClubForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const validName = validateFullName();
      const validEmail = validateEmail();
      const validRoast = validateRoast();

      if (!validName) {
        el.fullNameInput.focus();
        return;
      }
      if (!validEmail) {
        el.emailInput.focus();
        return;
      }
      if (!validRoast) {
        el.roastSelect.focus();
        return;
      }

      const passData = {
        fullName: el.fullNameInput.value.trim(),
        email: el.emailInput.value.trim(),
        roast: el.roastSelect.value,
        code: "VELVET15",
        savedToDevice: true
      };

      safeStorageSet(STORAGE_KEYS.VIP_PASS, JSON.stringify(passData));
      renderVipPass(passData);
      showToast("VIP Member Pass confirmed and saved to your device.");
      el.resetPassBtn.focus();
    });

    el.resetPassBtn.addEventListener("click", function () {
      safeStorageRemove(STORAGE_KEYS.VIP_PASS);
      el.tastingClubForm.reset();
      setFieldError(el.fullNameInput, el.fullNameError, "");
      setFieldError(el.emailInput, el.emailError, "");
      setFieldError(el.roastSelect, el.roastError, "");
      showClubForm();
      el.fullNameInput.focus();
      showToast("Member pass cleared. You can register another member.");
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    updateLiveStatusBadge();
    window.setInterval(updateLiveStatusBadge, 60000);

    initMobileMenu();
    renderSignaturePours();
    loadBagState();
    initModals();
    loadVipPass();
    initTastingClubForm();
  });
})();
