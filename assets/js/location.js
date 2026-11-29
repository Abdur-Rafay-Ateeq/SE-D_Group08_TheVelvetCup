document.addEventListener("DOMContentLoaded", () => {
  const BRANCH_ADDRESS = "Plot 14, F-7 Markaz, Islamabad";

  // Hours in 24-hour minutes from midnight.
  // Mon-Fri (1-5): 8:00 AM (480) to 11:30 PM (1410)
  // Sat-Sun (6, 0): 8:00 AM (480) to 2:00 AM (1560)
  const WEEKLY_SCHEDULE = {
    0: { name: "Sunday", openMin: 8 * 60, closeMin: 26 * 60, closeLabel: "2:00 AM" },
    1: { name: "Monday", openMin: 8 * 60, closeMin: 23 * 60 + 30, closeLabel: "11:30 PM" },
    2: { name: "Tuesday", openMin: 8 * 60, closeMin: 23 * 60 + 30, closeLabel: "11:30 PM" },
    3: { name: "Wednesday", openMin: 8 * 60, closeMin: 23 * 60 + 30, closeLabel: "11:30 PM" },
    4: { name: "Thursday", openMin: 8 * 60, closeMin: 23 * 60 + 30, closeLabel: "11:30 PM" },
    5: { name: "Friday", openMin: 8 * 60, closeMin: 23 * 60 + 30, closeLabel: "11:30 PM" },
    6: { name: "Saturday", openMin: 8 * 60, closeMin: 26 * 60, closeLabel: "2:00 AM" }
  };

  function updateLiveStatus() {
    const badgeEl = document.getElementById("live-status-badge");
    const detailEl = document.getElementById("live-status-detail");
    const timeEl = document.getElementById("live-local-time");

    if (!badgeEl || !detailEl) return;

    const now = new Date();
    const dayIndex = now.getDay();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const todaySchedule = WEEKLY_SCHEDULE[dayIndex];

    const isOpen =
      currentMinutes >= todaySchedule.openMin &&
      currentMinutes < todaySchedule.closeMin;

    badgeEl.classList.remove("status-badge--open", "status-badge--closed");

    if (isOpen) {
      badgeEl.classList.add("status-badge--open");
      badgeEl.textContent = "Open Now";
      detailEl.textContent = `Closes today at ${todaySchedule.closeLabel}`;
    } else {
      badgeEl.classList.add("status-badge--closed");
      badgeEl.textContent = "Closed Now";

      if (currentMinutes < todaySchedule.openMin) {
        detailEl.textContent = "Opens today at 8:00 AM";
      } else {
        const nextDayIndex = (dayIndex + 1) % 7;
        const nextDayName = WEEKLY_SCHEDULE[nextDayIndex].name;
        detailEl.textContent = `Opens ${nextDayName} at 8:00 AM`;
      }
    }

    if (timeEl) {
      const formattedTime = now.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit"
      });
      timeEl.textContent = `${todaySchedule.name} • ${formattedTime}`;
    }
  }

  function highlightTodayRow() {
    const table = document.getElementById("opening-hours-table");
    if (!table) return;

    const todayIndex = String(new Date().getDay());
    const rows = table.querySelectorAll("tbody tr[data-day]");

    rows.forEach((row) => {
      const isToday = row.getAttribute("data-day") === todayIndex;
      row.classList.toggle("is-today", isToday);

      const dayCell = row.querySelector("td:first-child");
      if (!dayCell) return;

      const existingPill = dayCell.querySelector(".today-pill");
      if (isToday && !existingPill) {
        const pill = document.createElement("span");
        pill.className = "today-pill";
        pill.textContent = "Today";
        dayCell.appendChild(pill);
      } else if (!isToday && existingPill) {
        existingPill.remove();
      }
    });
  }

  function setupCopyAddressButton() {
    const copyBtn = document.getElementById("copy-address-btn");
    if (!copyBtn) return;

    const defaultLabel = copyBtn.textContent.trim() || "Copy Address";
    let resetTimerId = null;

    const showCopiedState = () => {
      copyBtn.textContent = "Copied!";
      copyBtn.classList.add("is-copied");

      if (resetTimerId !== null) {
        window.clearTimeout(resetTimerId);
      }

      resetTimerId = window.setTimeout(() => {
        copyBtn.textContent = defaultLabel;
        copyBtn.classList.remove("is-copied");
        resetTimerId = null;
      }, 2000);
    };

    const fallbackCopy = (text) => {
      const tempInput = document.createElement("textarea");
      tempInput.value = text;
      tempInput.setAttribute("readonly", "");
      tempInput.style.position = "fixed";
      tempInput.style.opacity = "0";
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        document.execCommand("copy");
        showCopiedState();
      } finally {
        document.body.removeChild(tempInput);
      }
    };

    copyBtn.addEventListener("click", () => {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(BRANCH_ADDRESS)
          .then(showCopiedState)
          .catch(() => fallbackCopy(BRANCH_ADDRESS));
      } else {
        fallbackCopy(BRANCH_ADDRESS);
      }
    });
  }

  updateLiveStatus();
  highlightTodayRow();
  setupCopyAddressButton();

  // Refresh live status every minute in case the page stays open across opening/closing times.
  window.setInterval(updateLiveStatus, 60000);
});
