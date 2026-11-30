document.addEventListener("DOMContentLoaded", () => {
  // 1. Hamburger & Mobile Drawer
  const burger = document.querySelector("[data-vc-hamburger]");
  const drawer = document.querySelector("[data-vc-drawer]");

  if (burger && drawer) {
    const toggleDrawer = (forceState) => {
      const open = typeof forceState === "boolean" ? forceState : !drawer.classList.contains("is-open");
      drawer.classList.toggle("is-open", open);
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    burger.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleDrawer();
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => toggleDrawer(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        toggleDrawer(false);
      }
    });
  }

  // 2. Filter / Tab Pills (Rewards filter, Reservation tabs, Roast/Grind/Frequency selectors)
  document.querySelectorAll("[data-vc-group]").forEach((group) => {
    const pills = group.querySelectorAll("[data-vc-filter]");
    const targets = document.querySelectorAll("[data-vc-category]");

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => p.classList.remove("is-active"));
        pill.classList.add("is-active");

        const val = pill.dataset.vcFilter;
        if (!targets.length) return;

        targets.forEach((item) => {
          const match = val === "all" || item.dataset.vcCategory === val;
          item.style.display = match ? "" : "none";
          if (match) {
            item.style.animation = "none";
            void item.offsetHeight;
            item.style.animation = "vcCardEntrance 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards";
          }
        });
      });
    });
  });

  // 3. Interactive Table Floor Plan Selection (T1-T4)
  const seats = document.querySelectorAll("[data-vc-seat]:not([data-booked='true'])");
  seats.forEach((seat) => {
    seat.addEventListener("click", () => {
      seats.forEach((s) => s.classList.remove("is-selected"));
      seat.classList.add("is-selected");
    });
  });
});