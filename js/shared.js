(function () {
  "use strict";

  const isInPagesDir = /(?:^|[\\/])pages(?:[\\/]|$)/i.test(window.location.pathname);
  const rootPrefix = isInPagesDir ? "../" : "";
  const pagesPrefix = isInPagesDir ? "" : "pages/";

  const navLinks = [
    { label: "Home", href: rootPrefix + "index.html" },
    { label: "Our Story", href: pagesPrefix + "story.html" },
    { label: "Gallery", href: pagesPrefix + "gallery.html" },
    { label: "Menu", href: pagesPrefix + "menu.html" },
    { label: "Customizer", href: pagesPrefix + "customizer.html" },
    { label: "Order Bag", href: pagesPrefix + "bag.html" },
    { label: "Order Tracking", href: pagesPrefix + "order-tracking.html" },
    { label: "Reward Hub", href: pagesPrefix + "reward-hub.html" },
    { label: "Redeem Perks", href: pagesPrefix + "redeem-perks.html" },
    { label: "Subscription", href: pagesPrefix + "subscription.html" },
    { label: "Reserve a Table", href: pagesPrefix + "reserve.html" },
    { label: "Reviews", href: pagesPrefix + "reviews.html" },
    { label: "Account", href: pagesPrefix + "account.html" },
    { label: "Contact & FAQ", href: pagesPrefix + "contact-faq.html" }
  ];

  function ensureDrawer() {
    let drawer = document.getElementById("vc-nav-drawer");
    let backdrop = document.getElementById("vc-drawer-backdrop");

    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "vc-drawer-backdrop";
      backdrop.className = "vc-drawer-backdrop";
      backdrop.hidden = true;
      document.body.appendChild(backdrop);
    }

    if (!drawer) {
      drawer = document.createElement("nav");
      drawer.id = "vc-nav-drawer";
      drawer.className = "vc-nav-drawer";
      drawer.setAttribute("aria-label", "Main Navigation");
      drawer.setAttribute("aria-hidden", "true");

      const header = document.createElement("div");
      header.className = "vc-nav-drawer-header";

      const title = document.createElement("h2");
      title.className = "vc-nav-drawer-title";
      title.textContent = "The Velvet Cup";

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "vc-nav-drawer-close";
      closeBtn.setAttribute("aria-label", "Close navigation menu");
      closeBtn.innerHTML = "&times;";

      header.appendChild(title);
      header.appendChild(closeBtn);

      const ul = document.createElement("ul");
      ul.className = "vc-nav-drawer-list";

      navLinks.forEach(function (item) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = item.href;
        a.textContent = item.label;
        li.appendChild(a);
        ul.appendChild(li);
      });

      drawer.appendChild(header);
      drawer.appendChild(ul);
      document.body.appendChild(drawer);
    }

    const closeBtn = drawer.querySelector(".vc-nav-drawer-close");
    const hamburgers = Array.prototype.slice.call(
      document.querySelectorAll(".vc-hamburger")
    );

    function setOpen(open) {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      backdrop.hidden = !open;
      hamburgers.forEach(function (btn) {
        btn.setAttribute("aria-expanded", String(open));
      });
    }

    hamburgers.forEach(function (btn) {
      if (btn.dataset.vcDrawerBound === "true") return;
      btn.dataset.vcDrawerBound = "true";
      btn.addEventListener("click", function () {
        const willOpen = !drawer.classList.contains("is-open");
        setOpen(willOpen);
      });
    });

    if (closeBtn && closeBtn.dataset.vcDrawerBound !== "true") {
      closeBtn.dataset.vcDrawerBound = "true";
      closeBtn.addEventListener("click", function () {
        setOpen(false);
      });
    }

    if (backdrop.dataset.vcDrawerBound !== "true") {
      backdrop.dataset.vcDrawerBound = "true";
      backdrop.addEventListener("click", function () {
        setOpen(false);
      });
    }

    if (!document.documentElement.dataset.vcEscBound) {
      document.documentElement.dataset.vcEscBound = "true";
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && drawer.classList.contains("is-open")) {
          setOpen(false);
        }
      });
    }
  }

  function syncBagCount() {
    let count = 0;
    const keys = ["velvetBag", "velvet_bag", "cart", "vcBag"];
    for (let i = 0; i < keys.length; i += 1) {
      try {
        const raw = window.localStorage.getItem(keys[i]);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          count = parsed.reduce(function (sum, item) {
            return sum + (Number(item && item.qty) || 1);
          }, 0);
          break;
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = String(count);
    });
  }

  function init() {
    ensureDrawer();
    syncBagCount();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
