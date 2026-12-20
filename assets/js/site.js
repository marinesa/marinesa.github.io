(function () {
  // Theme toggle (respects system preference by default, persists user override)
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") {
    root.setAttribute("data-theme", saved);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        const current = root.getAttribute("data-theme");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const isDark = current ? current === "dark" : prefersDark;
        const next = isDark ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
      });
    }

    // One-click BibTeX copy buttons
    document.querySelectorAll(".copy-btn").forEach(function (btn) {
      if (btn.tagName !== "BUTTON") return;
      btn.addEventListener("click", function () {
        const pre = btn.closest(".bib-box, .bib-entry-card")?.querySelector("pre");
        if (!pre) return;
        navigator.clipboard.writeText(pre.textContent.trim()).then(function () {
          const orig = btn.textContent;
          btn.textContent = "Copied!";
          setTimeout(function () {
            btn.textContent = orig;
          }, 1500);
        });
      });
    });

    // Publications search + year + type filter
    const searchInput = document.getElementById("pub-search");
    const yearSelect = document.getElementById("pub-year-select");
    const filterButtons = document.querySelectorAll(".filter-pill");
    const pubItems = document.querySelectorAll(".pub-item[data-type]");
    const yearGroups = document.querySelectorAll(".year-group");
    const countEl = document.getElementById("pub-count");

    if (searchInput && pubItems.length > 0) {
      let activeFilter = "all";

      function applyFilters() {
        const q = searchInput.value.trim().toLowerCase();
        const selectedYear = yearSelect ? yearSelect.value : "all";
        let visible = 0;

        pubItems.forEach(function (item) {
          const type = item.getAttribute("data-type");
          const hasPdf = item.getAttribute("data-pdf") === "true";
          const year = item.getAttribute("data-year");
          const text = item.textContent.toLowerCase();

          let matchFilter = true;
          if (activeFilter === "pdf") {
            matchFilter = hasPdf;
          } else if (activeFilter !== "all") {
            matchFilter = type === activeFilter;
          }

          const matchYear = selectedYear === "all" || year === selectedYear;
          const matchQuery = !q || text.includes(q);
          const show = matchFilter && matchYear && matchQuery;
          item.classList.toggle("hidden", !show);
          if (show) visible++;
        });

        yearGroups.forEach(function (group) {
          const anyVisible = group.querySelector(".pub-item:not(.hidden)") !== null;
          group.classList.toggle("hidden", !anyVisible);
        });

        if (countEl) {
          countEl.textContent =
            visible === pubItems.length
              ? `Showing all ${pubItems.length} publications`
              : `Showing ${visible} of ${pubItems.length} publications`;
        }
      }

      searchInput.addEventListener("input", applyFilters);
      if (yearSelect) yearSelect.addEventListener("change", applyFilters);
      filterButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          filterButtons.forEach(function (b) {
            b.classList.remove("active");
          });
          btn.classList.add("active");
          activeFilter = btn.getAttribute("data-filter") || "all";
          applyFilters();
        });
      });
    }
  });
})();
