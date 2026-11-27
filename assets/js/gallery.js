/**
 * The Velvet Cup — Gallery Page Interactive Module
 * Handles:
 *  1. Dynamic rendering of 6 curated cafe moments from a JS array
 *  2. Category filter pills (aria-pressed), live search, dynamic counter & empty state
 *  3. Accessible fullscreen Lightbox modal with Next/Prev, Escape, backdrop click & focus trap
 *  4. localStorage persistence for last selected category filter, bookmarked/liked photos & bag state
 *  5. Responsive mobile navigation menu
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    GALLERY_CATEGORY: "velvetCup_galleryCategory",
    GALLERY_LIKES: "velvetCup_galleryLikes",
    BAG_COUNT: "velvetCup_bagCount",
    BAG_ITEMS: "velvetCup_bagItems"
  };

  const VALID_CATEGORIES = ["All", "Cozy Lounge", "Latte Art", "Roastery", "Pastries"];

  const GALLERY_MOMENTS = [
    {
      id: "warm-lounge",
      title: "Warm Lounge",
      category: "Cozy Lounge",
      image: "../assets/img/gallery-warm-lounge.jpg",
      alt: "Warm golden pendant lamps illuminating dark walnut tables, deep espresso banquettes, and steaming ceramic coffee cups inside The Velvet Cup lounge",
      caption: "Brass pendant lighting, deep espresso banquettes, and unhurried morning conversations beneath warm parchment stone walls.",
      timeTag: "Morning & Afternoon"
    },
    {
      id: "latte-art",
      title: "Latte Art",
      category: "Latte Art",
      image: "../assets/img/gallery-latte-art.jpg",
      alt: "Barista pouring steamed microfoam from a brushed brass pitcher into a dark ceramic cup to form a crisp rosetta tulip",
      caption: "Micro-textured steamed farm milk folded over a double ristretto in crisp multi-petal rosetta and tulip pours.",
      timeTag: "Pulled to Order"
    },
    {
      id: "espresso-bar",
      title: "Espresso Bar",
      category: "Roastery",
      image: "../assets/img/gallery-espresso-bar.jpg",
      alt: "Brass and matte-black multi-group espresso machine extracting tiger-striped shots beside glass jars of single-origin roasted beans",
      caption: "Our dual-boiler espresso station calibrated at 93°C with small-batch single-origin Arabica beans roasted every Tuesday.",
      timeTag: "House Roastery"
    },
    {
      id: "sofa-corner",
      title: "Sofa Corner",
      category: "Cozy Lounge",
      image: "../assets/img/gallery-sofa-corner.jpg",
      alt: "Plush cognac leather sofa and parchment armchair beside a round brass table with a hardcover book and cappuccino near sunlit windows",
      caption: "A quiet reading alcove framed by sheer linen curtains, tufted leather seating, and soft afternoon light.",
      timeTag: "Quiet Reading"
    },
    {
      id: "daily-pastries",
      title: "Daily Pastries",
      category: "Pastries",
      image: "../assets/img/gallery-daily-pastries.jpg",
      alt: "Golden laminated butter croissants, pistachio pain au chocolat, and cardamom knots displayed on ceramic platters at the pastry counter",
      caption: "Laminated French-butter croissants, pistachio pain au chocolat, and spiced cardamom knots baked fresh at 7:30 AM daily.",
      timeTag: "7:30 AM Bake"
    },
    {
      id: "evening-patio",
      title: "Evening Patio",
      category: "Cozy Lounge",
      image: "../assets/img/gallery-evening-patio.jpg",
      alt: "Twilight outdoor courtyard terrace strung with warm amber bistro lights, glowing brass table lanterns, jasmine planters, and cold brew glasses",
      caption: "Lantern-lit terrace tables in F-7 Markaz under amber string lights, paired with cold brews and evening espressos.",
      timeTag: "Dusk – 11 PM"
    }
  ];

  // Application State
  let activeCategory = "All";
  let searchQuery = "";
  let likedIds = [];
  let filteredMoments = GALLERY_MOMENTS.slice();
  let activeLightboxIndex = -1;
  let lastFocusedElement = null;
  let toastTimer = null;
  let bagItems = [];
  let bagCount = 0;

  // DOM References
  const el = {
    mobileMenuToggle: document.getElementById("mobileMenuToggle"),
    mobileNavMenu: document.getElementById("mobileNavMenu"),
    mobileJoinBtn: document.getElementById("mobileJoinBtn"),
    bagButton: document.getElementById("bagButton"),
    bagCountBadge: document.getElementById("bagCountBadge"),

    filterGroup: document.getElementById("galleryFilterGroup"),
    searchInput: document.getElementById("gallerySearchInput"),
    galleryCounter: document.getElementById("galleryCounter"),
    bookmarksCount: document.getElementById("galleryBookmarksCount"),
    galleryGrid: document.getElementById("galleryGrid"),
    emptyState: document.getElementById("galleryEmptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),

    // Lightbox Modal
    lightboxBackdrop: document.getElementById("lightboxBackdrop"),
    lightboxDialog: document.getElementById("lightboxDialog"),
    lightboxPosition: document.getElementById("lightboxPosition"),
    lightboxCloseBtn: document.getElementById("lightboxCloseBtn"),
    lightboxPrevBtn: document.getElementById("lightboxPrevBtn"),
    lightboxNextBtn: document.getElementById("lightboxNextBtn"),
    lightboxImage: document.getElementById("lightboxImage"),
    lightboxCategory: document.getElementById("lightboxCategory"),
    lightboxTitle: document.getElementById("lightboxTitle"),
    lightboxDesc: document.getElementById("lightboxDesc"),
    lightboxLikeBtn: document.getElementById("lightboxLikeBtn"),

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

  function createHeartSvg(isFilled) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", isFilled ? "currentColor" : "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
    );
    svg.appendChild(path);
    return svg;
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation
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
     Gallery Persistence (Filter + Bookmarked/Liked Photos)
     ------------------------------------------------------------------------ */
  function loadGalleryState() {
    const savedCategory = safeStorageGet(STORAGE_KEYS.GALLERY_CATEGORY);
    if (savedCategory && VALID_CATEGORIES.indexOf(savedCategory) !== -1) {
      activeCategory = savedCategory;
    }

    const rawLikes = safeStorageGet(STORAGE_KEYS.GALLERY_LIKES);
    if (rawLikes) {
      try {
        const parsed = JSON.parse(rawLikes);
        if (Array.isArray(parsed)) {
          const validIds = GALLERY_MOMENTS.map(function (m) { return m.id; });
          likedIds = parsed.filter(function (id) {
            return validIds.indexOf(id) !== -1;
          });
        }
      } catch (_) {
        likedIds = [];
      }
    }
  }

  function saveActiveCategory() {
    safeStorageSet(STORAGE_KEYS.GALLERY_CATEGORY, activeCategory);
  }

  function saveLikedIds() {
    safeStorageSet(STORAGE_KEYS.GALLERY_LIKES, JSON.stringify(likedIds));
  }

  function isMomentLiked(momentId) {
    return likedIds.indexOf(momentId) !== -1;
  }

  function toggleMomentLike(momentId) {
    const idx = likedIds.indexOf(momentId);
    const moment = GALLERY_MOMENTS.find(function (m) { return m.id === momentId; });
    const title = moment ? moment.title : "moment";

    if (idx === -1) {
      likedIds.push(momentId);
      showToast("Bookmarked " + title + " to your saved moments.");
    } else {
      likedIds.splice(idx, 1);
      showToast("Removed " + title + " from saved moments.");
    }

    saveLikedIds();
    updateBookmarksCounter();
    syncCardLikeButtons(momentId);
    syncLightboxLikeButton();
  }

  function updateBookmarksCounter() {
    if (!el.bookmarksCount) return;
    const count = likedIds.length;
    el.bookmarksCount.textContent =
      count + (count === 1 ? " bookmarked moment" : " bookmarked moments");
  }

  function syncCardLikeButtons(momentId) {
    const liked = isMomentLiked(momentId);
    const moment = GALLERY_MOMENTS.find(function (m) { return m.id === momentId; });
    const title = moment ? moment.title : "moment";
    const buttons = el.galleryGrid.querySelectorAll('[data-like-id="' + momentId + '"]');

    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(liked));
      btn.setAttribute(
        "aria-label",
        (liked ? "Remove bookmark for " : "Bookmark ") + title
      );
      btn.textContent = "";
      btn.appendChild(createHeartSvg(liked));
    });
  }

  /* ------------------------------------------------------------------------
     Filtering, Search & Dynamic Grid Rendering
     ------------------------------------------------------------------------ */
  function syncFilterPills() {
    if (!el.filterGroup) return;
    const pills = el.filterGroup.querySelectorAll(".vc-filter-pill");
    pills.forEach(function (pill) {
      const cat = pill.getAttribute("data-category");
      pill.setAttribute("aria-pressed", String(cat === activeCategory));
    });
  }

  function computeFilteredMoments() {
    const query = searchQuery.trim().toLowerCase();

    filteredMoments = GALLERY_MOMENTS.filter(function (moment) {
      const matchesCategory =
        activeCategory === "All" || moment.category === activeCategory;

      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = (
        moment.title +
        " " +
        moment.category +
        " " +
        moment.caption +
        " " +
        moment.timeTag
      ).toLowerCase();

      return haystack.indexOf(query) !== -1;
    });
  }

  function updateGalleryCounter() {
    if (!el.galleryCounter) return;
    const visible = filteredMoments.length;
    const total = GALLERY_MOMENTS.length;
    el.galleryCounter.textContent = "Showing " + visible + " of " + total + " moments";
  }

  function renderGalleryGrid() {
    if (!el.galleryGrid) return;

    computeFilteredMoments();
    updateGalleryCounter();
    syncFilterPills();
    updateBookmarksCounter();

    el.galleryGrid.textContent = "";

    if (filteredMoments.length === 0) {
      el.galleryGrid.hidden = true;
      if (el.emptyState) {
        el.emptyState.hidden = false;
      }
      return;
    }

    el.galleryGrid.hidden = false;
    if (el.emptyState) {
      el.emptyState.hidden = true;
    }

    filteredMoments.forEach(function (moment, index) {
      const liked = isMomentLiked(moment.id);

      const col = document.createElement("div");
      col.className = "col-12 col-md-6 col-lg-4";

      const card = document.createElement("article");
      card.className = "vc-gallery-card";

      // Media wrapper with lightbox trigger + independent bookmark button
      const media = document.createElement("div");
      media.className = "vc-gallery-media";

      const openTrigger = document.createElement("button");
      openTrigger.type = "button";
      openTrigger.className = "vc-gallery-open-trigger";
      openTrigger.setAttribute("aria-label", "Open " + moment.title + " in fullscreen lightbox");
      openTrigger.addEventListener("click", function (event) {
        openLightbox(index, event.currentTarget);
      });

      const img = document.createElement("img");
      img.src = moment.image;
      img.alt = moment.alt;
      img.loading = index < 3 ? "eager" : "lazy";

      const badge = document.createElement("span");
      badge.className = "vc-gallery-category-badge";
      badge.textContent = moment.category;

      const hint = document.createElement("span");
      hint.className = "vc-gallery-expand-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = "Inspect";

      openTrigger.appendChild(img);
      openTrigger.appendChild(badge);
      openTrigger.appendChild(hint);

      const likeBtn = document.createElement("button");
      likeBtn.type = "button";
      likeBtn.className = "vc-like-btn";
      likeBtn.setAttribute("data-like-id", moment.id);
      likeBtn.setAttribute("aria-pressed", String(liked));
      likeBtn.setAttribute(
        "aria-label",
        (liked ? "Remove bookmark for " : "Bookmark ") + moment.title
      );
      likeBtn.appendChild(createHeartSvg(liked));
      likeBtn.addEventListener("click", function () {
        toggleMomentLike(moment.id);
      });

      media.appendChild(openTrigger);
      media.appendChild(likeBtn);

      // Card Body
      const body = document.createElement("div");
      body.className = "vc-gallery-body";

      const titleHeading = document.createElement("h3");
      titleHeading.className = "m-0";

      const titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "vc-gallery-title-btn";
      titleBtn.textContent = moment.title;
      titleBtn.addEventListener("click", function (event) {
        openLightbox(index, event.currentTarget);
      });
      titleHeading.appendChild(titleBtn);

      const caption = document.createElement("p");
      caption.className = "vc-gallery-caption";
      caption.textContent = moment.caption;

      const footer = document.createElement("div");
      footer.className = "vc-gallery-footer";

      const timeMeta = document.createElement("span");
      timeMeta.className = "vc-gallery-meta";
      timeMeta.textContent = moment.timeTag;

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "vc-btn vc-btn-espresso vc-btn-sm";
      viewBtn.textContent = "View Moment";
      viewBtn.setAttribute("aria-label", "View " + moment.title + " in fullscreen lightbox");
      viewBtn.addEventListener("click", function (event) {
        openLightbox(index, event.currentTarget);
      });

      footer.appendChild(timeMeta);
      footer.appendChild(viewBtn);

      body.appendChild(titleHeading);
      body.appendChild(caption);
      body.appendChild(footer);

      card.appendChild(media);
      card.appendChild(body);
      col.appendChild(card);
      el.galleryGrid.appendChild(col);
    });
  }

  function resetAllFilters() {
    activeCategory = "All";
    searchQuery = "";
    if (el.searchInput) {
      el.searchInput.value = "";
    }
    saveActiveCategory();
    renderGalleryGrid();

    if (el.filterGroup) {
      const allPill = el.filterGroup.querySelector('[data-category="All"]');
      if (allPill) {
        allPill.focus();
      }
    }
  }

  function initFilterControls() {
    if (el.filterGroup) {
      el.filterGroup.addEventListener("click", function (event) {
        const pill = event.target.closest(".vc-filter-pill");
        if (!pill) return;

        const nextCategory = pill.getAttribute("data-category");
        if (!nextCategory || VALID_CATEGORIES.indexOf(nextCategory) === -1) return;

        activeCategory = nextCategory;
        saveActiveCategory();
        renderGalleryGrid();
      });
    }

    if (el.searchInput) {
      el.searchInput.addEventListener("input", function () {
        searchQuery = el.searchInput.value;
        renderGalleryGrid();
      });
    }

    if (el.resetFiltersBtn) {
      el.resetFiltersBtn.addEventListener("click", resetAllFilters);
    }
  }

  /* ------------------------------------------------------------------------
     Accessible Fullscreen Lightbox Modal
     ------------------------------------------------------------------------ */
  function syncLightboxLikeButton() {
    if (!el.lightboxLikeBtn || activeLightboxIndex < 0) return;
    const current = filteredMoments[activeLightboxIndex];
    if (!current) return;

    const liked = isMomentLiked(current.id);
    el.lightboxLikeBtn.setAttribute("aria-pressed", String(liked));
    el.lightboxLikeBtn.textContent = liked ? "Bookmarked" : "Bookmark Moment";
  }

  function updateLightboxContent() {
    if (activeLightboxIndex < 0 || activeLightboxIndex >= filteredMoments.length) return;

    const moment = filteredMoments[activeLightboxIndex];
    el.lightboxImage.src = moment.image;
    el.lightboxImage.alt = moment.alt;
    el.lightboxCategory.textContent = moment.category;
    el.lightboxTitle.textContent = moment.title;
    el.lightboxDesc.textContent = moment.caption;
    el.lightboxPosition.textContent =
      "Moment " + (activeLightboxIndex + 1) + " of " + filteredMoments.length;

    const disableNav = filteredMoments.length <= 1;
    el.lightboxPrevBtn.disabled = disableNav;
    el.lightboxNextBtn.disabled = disableNav;

    syncLightboxLikeButton();
  }

  function openLightbox(index, triggerEl) {
    if (!filteredMoments.length || index < 0 || index >= filteredMoments.length) return;

    lastFocusedElement = triggerEl || document.activeElement;
    activeLightboxIndex = index;
    updateLightboxContent();

    el.lightboxBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    el.lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!el.lightboxBackdrop || el.lightboxBackdrop.hidden) return;

    el.lightboxBackdrop.hidden = true;
    document.body.style.overflow = "";
    activeLightboxIndex = -1;

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function stepLightbox(direction) {
    if (filteredMoments.length <= 1 || activeLightboxIndex < 0) return;
    const total = filteredMoments.length;
    activeLightboxIndex = (activeLightboxIndex + direction + total) % total;
    updateLightboxContent();
  }

  function initLightbox() {
    if (!el.lightboxBackdrop || !el.lightboxDialog) return;

    el.lightboxCloseBtn.addEventListener("click", closeLightbox);
    el.lightboxPrevBtn.addEventListener("click", function () {
      stepLightbox(-1);
    });
    el.lightboxNextBtn.addEventListener("click", function () {
      stepLightbox(1);
    });

    el.lightboxLikeBtn.addEventListener("click", function () {
      if (activeLightboxIndex < 0 || !filteredMoments[activeLightboxIndex]) return;
      toggleMomentLike(filteredMoments[activeLightboxIndex].id);
    });

    el.lightboxBackdrop.addEventListener("click", function (event) {
      if (event.target === el.lightboxBackdrop) {
        closeLightbox();
      }
    });

    el.lightboxDialog.addEventListener("keydown", function (event) {
      trapFocus(el.lightboxDialog, event);
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Shared Bag Persistence & Bag Summary Modal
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

      if (el.lightboxBackdrop && !el.lightboxBackdrop.hidden) {
        closeLightbox();
      } else if (el.bagBackdrop && !el.bagBackdrop.hidden) {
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
    initMobileMenu();
    loadBagState();
    initBagModal();

    loadGalleryState();
    initFilterControls();
    initLightbox();
    initGlobalEscapeHandler();

    renderGalleryGrid();
  });
})();
