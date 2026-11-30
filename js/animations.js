/**
 * The Velvet Cup — Shared Luxury Animations Controller
 * Handles hamburger X morph, drawer link stagger, hero entrance,
 * IntersectionObserver scroll reveals, and cart badge pop.
 */
(function (window, document) {
  "use strict";

  function initAnimations() {
    if (document.documentElement.dataset.vcAnimationsInit === "true") {
      return;
    }
    document.documentElement.dataset.vcAnimationsInit = "true";

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Sync 3-line hamburger X morph with drawer aria-expanded state
    const hamburger = document.querySelector(".vc-hamburger");
    if (hamburger) {
      const syncHamburger = function () {
        const expanded = hamburger.getAttribute("aria-expanded") === "true";
        hamburger.classList.toggle("is-open", expanded);
      };
      syncHamburger();

      const attrObs = new MutationObserver(syncHamburger);
      attrObs.observe(hamburger, {
        attributes: true,
        attributeFilter: ["aria-expanded"],
      });
    }

    // 2. Stagger indices for drawer links
    document.querySelectorAll(".vc-drawer-link").forEach(function (link, idx) {
      link.style.setProperty("--vc-i", String(idx));
    });

    // 3. Cart badge pop on updates
    function pulseCartBadges() {
      document.querySelectorAll("[data-cart-count]").forEach(function (badge) {
        badge.classList.remove("vc-cart-pop");
        void badge.offsetWidth;
        badge.classList.add("vc-cart-pop");
      });
    }

    document.addEventListener("velvet:cart-updated", pulseCartBadges);
    window.addEventListener("storage", function (e) {
      if (e.key === "velvetCup_cart") pulseCartBadges();
    });

    if (reducedMotion) return;

    // 4. Hero & above-the-fold staggered entrance
    const heroTargets = document.querySelectorAll(
      ".page-hero .eyebrow, .page-hero h1, .page-hero .lead, .page-hero .card-actions, .bag-hero .eyebrow, .bag-hero h1, .bag-hero p, .bag-hero .order-stepper, main > section:first-of-type .eyebrow, main > section:first-of-type [class*='eyebrow'], main > section:first-of-type h1, main > section:first-of-type .lead, main > section:first-of-type [class*='lead'], main > section:first-of-type .btn"
    );
    heroTargets.forEach(function (el, idx) {
      el.style.setProperty("--vc-delay", Math.min(idx * 70, 350) + "ms");
      el.classList.add("vc-hero-anim");
    });

    // 5. Scroll-triggered reveals with safe fallback
    const revealTargets = document.querySelectorAll(
      "main > section, main > .section, .card, .vc-card, .panel-card, .vc-section, article"
    );

    if ("IntersectionObserver" in window && revealTargets.length) {
      const observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.remove("vc-reveal-pending");
              entry.target.classList.add("vc-reveal-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -20px 0px" }
      );

      revealTargets.forEach(function (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.94) {
          el.classList.add("vc-reveal-pending");
          observer.observe(el);
        } else {
          el.classList.add("vc-reveal-visible");
        }
      });

      // Safety fallback: never leave any element hidden
      window.setTimeout(function () {
        observer.disconnect();
        revealTargets.forEach(function (el) {
          el.classList.remove("vc-reveal-pending");
          el.classList.add("vc-reveal-visible");
        });
      }, 1600);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAnimations);
  } else {
    initAnimations();
  }
})(window, document);
