/**
 * The Velvet Cup — Shared Navigation, Bag Badge & Toast Utilities
 * Pure Vanilla JS (zero external runtime requirements beyond optional Bootstrap Collapse).
 */
(function (window, document) {
  "use strict";

  var CART_KEY = "velvetCup_cart";

  function readCartCount() {
    try {
      var raw = window.localStorage.getItem(CART_KEY);
      if (!raw) return 0;
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return 0;
      return parsed.reduce(function (sum, item) {
        var qty = Number(item && item.quantity);
        return sum + (Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0);
      }, 0);
    } catch (err) {
      return 0;
    }
  }

  function updateBagBadges() {
    var count = readCartCount();
    var badges = document.querySelectorAll("[data-cart-count], .vc-bag-badge");
    badges.forEach(function (badge) {
      badge.textContent = String(count);
      badge.setAttribute(
        "aria-label",
        count + (count === 1 ? " item in bag" : " items in bag")
      );
    });
  }

  function initMobileNavbar() {
    var toggle = document.getElementById("vc-nav-toggle");
    var menu = document.getElementById("vc-nav-menu");
    if (!toggle || !menu) return;

    // Fallback toggle when Bootstrap JS bundle is unavailable (e.g., offline)
    toggle.addEventListener("click", function () {
      if (window.bootstrap && window.bootstrap.Collapse) {
        return;
      }
      var isOpen = menu.classList.toggle("show");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("show")) {
        if (window.bootstrap && window.bootstrap.Collapse) {
          var instance = window.bootstrap.Collapse.getOrCreateInstance(menu);
          instance.hide();
        } else {
          menu.classList.remove("show");
        }
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  function showToast(message) {
    if (!document.body || !message) return;

    var region = document.getElementById("vc-toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "vc-toast-region";
      region.className = "vc-toast-region";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      document.body.appendChild(region);
    }

    var toast = document.createElement("div");
    toast.className = "vc-toast";
    toast.setAttribute("role", "status");
    toast.textContent = String(message);
    region.appendChild(toast);

    window.requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });

    window.setTimeout(function () {
      toast.classList.remove("is-visible");
      window.setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 240);
    }, 3200);
  }

  function init() {
    updateBagBadges();
    initMobileNavbar();
    initReviewsPage();
  }

  /* ========================================================================
     Customer Reviews Module (active when #review-form or #reviews-list exists)
     ======================================================================== */
  function initReviewsPage() {
    var reviewsListEl = document.getElementById("reviews-list");
    var reviewFormEl = document.getElementById("review-form");
    if (!reviewsListEl && !reviewFormEl) return;

    var STORAGE_KEY = "velvetCup_reviews";

    var INITIAL_REVIEWS = [
      {
        id: "rev-1",
        name: "Sara Ahmed",
        rating: 5,
        category: "Coffee",
        date: "2026-11-18",
        text: "The Velvet Cortado here is unmatched in Islamabad. Rich crema, balanced hazelnut undertones, and the barista remembered my oat milk preference on my second visit.",
        verified: true,
      },
      {
        id: "rev-2",
        name: "Usman Tariq",
        rating: 5,
        category: "Ambience",
        date: "2026-11-14",
        text: "Warm lighting, deep espresso wood tones, and soft jazz make this my favorite spot in F-7 Markaz to read or catch up on deep work without feeling rushed.",
        verified: true,
      },
      {
        id: "rev-3",
        name: "Hina Malik",
        rating: 5,
        category: "Service",
        date: "2026-11-10",
        text: "Joined the Velvet Loyalty Club at the counter and redeemed my first complimentary pistachio croissant within two weeks. Friendly staff who genuinely care about craft.",
        verified: true,
      },
      {
        id: "rev-4",
        name: "Bilal Qureshi",
        rating: 5,
        category: "Coffee",
        date: "2026-11-05",
        text: "Their single-origin Ethiopian pour-over has bright berry notes and zero bitterness. Easily the most consistent specialty brew bar in town.",
        verified: true,
      },
      {
        id: "rev-5",
        name: "Ayesha Khan",
        rating: 4,
        category: "Ambience",
        date: "2026-10-29",
        text: "Gorgeous interior and super cozy window booths. Weekend evenings get pleasantly lively, so booking a table ahead via Reserve is definitely worth it.",
        verified: true,
      },
      {
        id: "rev-6",
        name: "Hamza Raza",
        rating: 5,
        category: "Service",
        date: "2026-10-22",
        text: "Ordered ahead for an early morning pickup and everything was piping hot, neatly packed, and ready right on the minute with my loyalty points credited automatically.",
        verified: true,
      },
      {
        id: "rev-7",
        name: "Zainab Farooq",
        rating: 5,
        category: "Coffee",
        date: "2026-10-15",
        text: "The Iced Velvet Spanish Latte hits the sweet spot without overpowering the espresso roast. Paired with the almond biscotti, it is pure comfort.",
        verified: true,
      },
    ];

    var RATING_LABELS = {
      1: "1 / 5 — Needs work",
      2: "2 / 5 — Fair",
      3: "3 / 5 — Good",
      4: "4 / 5 — Very Good",
      5: "5 / 5 — Exceptional",
    };

    var state = {
      reviews: [],
      activeFilter: "All Reviews",
      selectedRating: 0,
      touched: {
        rating: false,
        name: false,
        email: false,
        category: false,
        message: false,
      },
    };

    var els = {
      avgRating: document.getElementById("avg-rating-value"),
      summaryStars: document.getElementById("summary-stars"),
      totalCount: document.getElementById("total-reviews-count"),
      breakdown: document.getElementById("rating-breakdown"),
      filterBar: document.getElementById("category-filter-bar"),
      filterStatus: document.getElementById("filter-status-text"),
      reviewsList: reviewsListEl,
      emptyState: document.getElementById("reviews-empty-state"),
      resetFilterBtn: document.getElementById("reset-filter-btn"),
      form: reviewFormEl,
      formSuccess: document.getElementById("form-success-banner"),
      starGroup: document.getElementById("star-rating-group"),
      starButtons: [],
      starHint: document.getElementById("star-rating-hint"),
      nameInput: document.getElementById("reviewer-name"),
      emailInput: document.getElementById("reviewer-email"),
      categorySelect: document.getElementById("review-category"),
      messageInput: document.getElementById("review-message"),
      charCount: document.getElementById("message-char-count"),
      ratingError: document.getElementById("rating-error"),
      nameError: document.getElementById("name-error"),
      emailError: document.getElementById("email-error"),
      categoryError: document.getElementById("category-error"),
      messageError: document.getElementById("message-error"),
    };

    if (els.starGroup) {
      els.starButtons = Array.prototype.slice.call(
        els.starGroup.querySelectorAll(".star-btn")
      );
    }

    function loadReviews() {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (err) {
        // Fall back to initial reviews if storage is unavailable
      }
      return INITIAL_REVIEWS.slice();
    }

    function saveReviews(reviews) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
      } catch (err) {
        // Ignore quota / privacy mode errors gracefully
      }
    }

    function createStarSvg(filled, size) {
      var svgNS = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("width", String(size || 16));
      svg.setAttribute("height", String(size || 16));
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("aria-hidden", "true");
      if (!filled) {
        svg.setAttribute("class", "star-muted");
      }

      var path = document.createElementNS(svgNS, "path");
      path.setAttribute(
        "d",
        "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
      );
      svg.appendChild(path);
      return svg;
    }

    function formatDisplayDate(isoDate) {
      if (!isoDate) return "";
      var parts = String(isoDate).split("-");
      if (parts.length === 3) {
        var dt = new Date(
          Number(parts[0]),
          Number(parts[1]) - 1,
          Number(parts[2])
        );
        if (!Number.isNaN(dt.getTime())) {
          return dt.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        }
      }
      return String(isoDate);
    }

    function getInitials(name) {
      var words = String(name || "VG")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (words.length === 0) return "VG";
      if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }

    function renderRatingSummary() {
      var total = state.reviews.length;
      var sum = state.reviews.reduce(function (acc, item) {
        return acc + (Number(item.rating) || 0);
      }, 0);
      var avg = total > 0 ? sum / total : 0;

      if (els.avgRating) {
        els.avgRating.textContent = avg.toFixed(1);
      }

      if (els.totalCount) {
        els.totalCount.textContent =
          total + (total === 1 ? " Verified Review" : " Verified Reviews");
      }

      if (els.summaryStars) {
        els.summaryStars.innerHTML = "";
        var rounded = Math.round(avg);
        for (var i = 1; i <= 5; i += 1) {
          els.summaryStars.appendChild(createStarSvg(i <= rounded, 18));
        }
      }

      if (els.breakdown) {
        els.breakdown.innerHTML = "";
        [5, 4, 3, 2, 1].forEach(function (starLevel) {
          var count = state.reviews.filter(function (r) {
            return Number(r.rating) === starLevel;
          }).length;
          var pct = total > 0 ? Math.round((count / total) * 100) : 0;

          var row = document.createElement("div");
          row.className = "breakdown-row";

          var label = document.createElement("span");
          label.textContent = starLevel + " ★";

          var track = document.createElement("div");
          track.className = "breakdown-track";
          var fill = document.createElement("div");
          fill.className = "breakdown-fill";
          fill.style.width = pct + "%";
          track.appendChild(fill);

          var countSpan = document.createElement("span");
          countSpan.className = "text-end";
          countSpan.textContent = String(count);

          row.appendChild(label);
          row.appendChild(track);
          row.appendChild(countSpan);
          els.breakdown.appendChild(row);
        });
      }
    }

    function getFilteredReviews() {
      var filter = state.activeFilter;
      if (filter === "All Reviews") {
        return state.reviews;
      }
      if (filter === "5 Stars") {
        return state.reviews.filter(function (rev) {
          return Number(rev.rating) === 5;
        });
      }
      return state.reviews.filter(function (rev) {
        return rev.category === filter;
      });
    }

    function buildReviewCard(review) {
      var article = document.createElement("article");
      article.className = "review-card";

      var top = document.createElement("div");
      top.className = "review-card-top";

      var identity = document.createElement("div");
      identity.className = "reviewer-identity";

      var avatar = document.createElement("div");
      avatar.className = "reviewer-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = getInitials(review.name);

      var nameBlock = document.createElement("div");
      var nameHeading = document.createElement("h3");
      nameHeading.className = "reviewer-name";
      nameHeading.textContent = review.name;

      var dateEl = document.createElement("time");
      dateEl.className = "review-date d-block";
      dateEl.setAttribute("datetime", review.date || "");
      dateEl.textContent = formatDisplayDate(review.date);

      nameBlock.appendChild(nameHeading);
      nameBlock.appendChild(dateEl);
      identity.appendChild(avatar);
      identity.appendChild(nameBlock);

      var catTag = document.createElement("span");
      catTag.className = "review-category-tag";
      catTag.textContent = review.category;

      top.appendChild(identity);
      top.appendChild(catTag);

      var starsRow = document.createElement("div");
      starsRow.className = "review-stars-row";

      var starsWrap = document.createElement("div");
      starsWrap.className = "review-stars";
      starsWrap.setAttribute("aria-label", review.rating + " out of 5 stars");
      for (var i = 1; i <= 5; i += 1) {
        starsWrap.appendChild(createStarSvg(i <= Number(review.rating), 16));
      }

      var ratingNum = document.createElement("span");
      ratingNum.className = "review-rating-num";
      ratingNum.setAttribute("aria-hidden", "true");
      ratingNum.textContent = Number(review.rating).toFixed(1);

      starsRow.appendChild(starsWrap);
      starsRow.appendChild(ratingNum);

      var body = document.createElement("p");
      body.className = "review-body";
      body.textContent = review.text;

      var foot = document.createElement("div");
      foot.className = "review-verified-foot";
      foot.textContent = "✓ Verified Velvet Cup Guest";

      article.appendChild(top);
      article.appendChild(starsRow);
      article.appendChild(body);
      article.appendChild(foot);

      return article;
    }

    function renderReviewsList() {
      var filtered = getFilteredReviews();

      if (els.filterStatus) {
        if (state.activeFilter === "All Reviews") {
          els.filterStatus.textContent =
            "Showing all " + filtered.length + " reviews";
        } else {
          els.filterStatus.textContent =
            "Showing " +
            filtered.length +
            (filtered.length === 1 ? " review" : " reviews") +
            ' in "' +
            state.activeFilter +
            '"';
        }
      }

      if (!els.reviewsList || !els.emptyState) return;

      els.reviewsList.innerHTML = "";

      if (filtered.length === 0) {
        els.reviewsList.hidden = true;
        els.emptyState.hidden = false;
        return;
      }

      els.reviewsList.hidden = false;
      els.emptyState.hidden = true;

      filtered.forEach(function (review) {
        els.reviewsList.appendChild(buildReviewCard(review));
      });
    }

    function setActiveFilter(nextFilter) {
      state.activeFilter = nextFilter;
      if (els.filterBar) {
        var buttons = els.filterBar.querySelectorAll(".filter-pill");
        buttons.forEach(function (btn) {
          var isMatch = btn.getAttribute("data-filter") === nextFilter;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-pressed", String(isMatch));
        });
      }
      renderReviewsList();
    }

    function updateStarUI(previewValue) {
      var activeVal = previewValue || state.selectedRating;

      els.starButtons.forEach(function (btn) {
        var val = Number(btn.getAttribute("data-value"));
        var isSelected = state.selectedRating > 0 && val <= state.selectedRating;
        var isHovered = previewValue > 0 && val <= previewValue;

        btn.classList.toggle("is-selected", isSelected);
        btn.classList.toggle("is-hovered", isHovered);
        btn.setAttribute("aria-checked", String(val === state.selectedRating));

        var focusableVal = state.selectedRating > 0 ? state.selectedRating : 1;
        btn.setAttribute("tabindex", val === focusableVal ? "0" : "-1");
      });

      if (els.starHint) {
        els.starHint.textContent = activeVal
          ? RATING_LABELS[activeVal]
          : "Select 1–5 stars";
      }
    }

    function selectStar(value, focusButton) {
      var num = Math.min(5, Math.max(1, Number(value)));
      state.selectedRating = num;
      state.touched.rating = true;
      updateStarUI(0);
      validateRating();

      if (focusButton) {
        var target = els.starButtons.find(function (btn) {
          return Number(btn.getAttribute("data-value")) === num;
        });
        if (target) target.focus();
      }
    }

    function initStarSelector() {
      if (!els.starGroup || els.starButtons.length === 0) return;

      els.starButtons.forEach(function (btn) {
        var val = Number(btn.getAttribute("data-value"));

        btn.addEventListener("click", function () {
          selectStar(val, false);
        });

        btn.addEventListener("mouseenter", function () {
          updateStarUI(val);
        });

        btn.addEventListener("keydown", function (event) {
          var nextVal = null;
          if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            nextVal = val >= 5 ? 1 : val + 1;
          } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            nextVal = val <= 1 ? 5 : val - 1;
          } else if (event.key === "Home") {
            event.preventDefault();
            nextVal = 1;
          } else if (event.key === "End") {
            event.preventDefault();
            nextVal = 5;
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            selectStar(val, false);
            return;
          } else if (event.key >= "1" && event.key <= "5") {
            event.preventDefault();
            nextVal = Number(event.key);
          }

          if (nextVal !== null) {
            selectStar(nextVal, true);
          }
        });
      });

      els.starGroup.addEventListener("mouseleave", function () {
        updateStarUI(0);
      });
    }

    function setFieldError(control, errorEl, message) {
      var hasError = Boolean(message);
      if (errorEl) {
        errorEl.textContent = message || "";
      }
      if (control) {
        control.classList.toggle("is-invalid", hasError);
        control.setAttribute("aria-invalid", String(hasError));
      }
      return !hasError;
    }

    function validateRating() {
      if (state.selectedRating < 1 || state.selectedRating > 5) {
        return setFieldError(
          els.starGroup,
          els.ratingError,
          "Please select a star rating from 1 to 5."
        );
      }
      return setFieldError(els.starGroup, els.ratingError, "");
    }

    function validateName() {
      var value = els.nameInput ? els.nameInput.value.trim() : "";
      if (!value) {
        return setFieldError(
          els.nameInput,
          els.nameError,
          "Please enter your name."
        );
      }
      if (value.length < 2) {
        return setFieldError(
          els.nameInput,
          els.nameError,
          "Name must be at least 2 characters long."
        );
      }
      return setFieldError(els.nameInput, els.nameError, "");
    }

    function validateEmail() {
      var value = els.emailInput ? els.emailInput.value.trim() : "";
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!value) {
        return setFieldError(
          els.emailInput,
          els.emailError,
          "Please enter your email address."
        );
      }
      if (!emailPattern.test(value)) {
        return setFieldError(
          els.emailInput,
          els.emailError,
          "Please enter a valid email address (e.g., sara@example.com)."
        );
      }
      return setFieldError(els.emailInput, els.emailError, "");
    }

    function validateCategory() {
      var value = els.categorySelect ? els.categorySelect.value : "";
      if (!value) {
        return setFieldError(
          els.categorySelect,
          els.categoryError,
          "Please select an experience category."
        );
      }
      return setFieldError(els.categorySelect, els.categoryError, "");
    }

    function validateMessage() {
      var value = els.messageInput ? els.messageInput.value.trim() : "";
      if (!value) {
        return setFieldError(
          els.messageInput,
          els.messageError,
          "Please share a few words about your visit."
        );
      }
      if (value.length < 10) {
        return setFieldError(
          els.messageInput,
          els.messageError,
          "Please write at least 10 characters (" + value.length + "/10)."
        );
      }
      return setFieldError(els.messageInput, els.messageError, "");
    }

    function updateCharCount() {
      if (!els.messageInput || !els.charCount) return;
      els.charCount.textContent = els.messageInput.value.length + " / 400";
    }

    function resetFormState() {
      if (els.form) els.form.reset();
      state.selectedRating = 0;
      state.touched = {
        rating: false,
        name: false,
        email: false,
        category: false,
        message: false,
      };
      updateStarUI(0);
      updateCharCount();
      setFieldError(els.starGroup, els.ratingError, "");
      setFieldError(els.nameInput, els.nameError, "");
      setFieldError(els.emailInput, els.emailError, "");
      setFieldError(els.categorySelect, els.categoryError, "");
      setFieldError(els.messageInput, els.messageError, "");
    }

    function initFormListeners() {
      if (!els.form) return;

      if (els.nameInput) {
        els.nameInput.addEventListener("blur", function () {
          state.touched.name = true;
          validateName();
        });
        els.nameInput.addEventListener("input", function () {
          if (state.touched.name) validateName();
        });
      }

      if (els.emailInput) {
        els.emailInput.addEventListener("blur", function () {
          state.touched.email = true;
          validateEmail();
        });
        els.emailInput.addEventListener("input", function () {
          if (state.touched.email) validateEmail();
        });
      }

      if (els.categorySelect) {
        els.categorySelect.addEventListener("change", function () {
          state.touched.category = true;
          validateCategory();
        });
        els.categorySelect.addEventListener("blur", function () {
          state.touched.category = true;
          validateCategory();
        });
      }

      if (els.messageInput) {
        els.messageInput.addEventListener("blur", function () {
          state.touched.message = true;
          validateMessage();
        });
        els.messageInput.addEventListener("input", function () {
          updateCharCount();
          if (state.touched.message) validateMessage();
        });
      }

      els.form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (els.formSuccess) els.formSuccess.hidden = true;

        state.touched.rating = true;
        state.touched.name = true;
        state.touched.email = true;
        state.touched.category = true;
        state.touched.message = true;

        var isRatingValid = validateRating();
        var isNameValid = validateName();
        var isEmailValid = validateEmail();
        var isCategoryValid = validateCategory();
        var isMessageValid = validateMessage();

        if (
          !isRatingValid ||
          !isNameValid ||
          !isEmailValid ||
          !isCategoryValid ||
          !isMessageValid
        ) {
          if (!isRatingValid && els.starButtons[0]) {
            els.starButtons[0].focus();
          } else if (!isNameValid && els.nameInput) {
            els.nameInput.focus();
          } else if (!isEmailValid && els.emailInput) {
            els.emailInput.focus();
          } else if (!isCategoryValid && els.categorySelect) {
            els.categorySelect.focus();
          } else if (!isMessageValid && els.messageInput) {
            els.messageInput.focus();
          }
          return;
        }

        var newReview = {
          id: "rev-" + Date.now(),
          name: els.nameInput.value.trim(),
          rating: state.selectedRating,
          category: els.categorySelect.value,
          date: new Date().toISOString().slice(0, 10),
          text: els.messageInput.value.trim(),
          verified: true,
        };

        state.reviews.unshift(newReview);
        saveReviews(state.reviews);
        renderRatingSummary();

        var matchesCurrentFilter =
          state.activeFilter === "All Reviews" ||
          (state.activeFilter === "5 Stars" && newReview.rating === 5) ||
          state.activeFilter === newReview.category;

        if (!matchesCurrentFilter) {
          setActiveFilter("All Reviews");
        } else {
          renderReviewsList();
        }

        resetFormState();

        if (els.formSuccess) {
          els.formSuccess.hidden = false;
        }

        showToast(
          "Thank you, " + newReview.name + "! Your review is now live."
        );
      });
    }

    function initFilters() {
      if (els.filterBar) {
        els.filterBar.addEventListener("click", function (event) {
          var btn = event.target.closest(".filter-pill");
          if (!btn) return;
          var filterValue = btn.getAttribute("data-filter");
          if (filterValue) {
            setActiveFilter(filterValue);
          }
        });
      }

      if (els.resetFilterBtn) {
        els.resetFilterBtn.addEventListener("click", function () {
          setActiveFilter("All Reviews");
        });
      }
    }

    state.reviews = loadReviews();
    renderRatingSummary();
    renderReviewsList();
    initFilters();
    initStarSelector();
    initFormListeners();
    updateStarUI(0);
    updateCharCount();
  }

  window.VelvetUI = {
    updateBagBadges: updateBagBadges,
    showToast: showToast,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
