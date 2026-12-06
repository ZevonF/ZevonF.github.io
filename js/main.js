/* ==========================================================================
   Zexu Feng (2468496) — Academic Portfolio Client Script
   Handles dark/light theme persistence, mobile navigation, project filters,
   and live Navigation Timing API telemetry in the footer.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");
  const menuBtn = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", resolved);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(resolved === "dark"));
    }
    if (themeIcon) {
      themeIcon.textContent = resolved === "dark" ? "☾" : "☀";
    }
    if (themeLabel) {
      themeLabel.textContent = resolved === "dark" ? "Dark" : "Light";
    }
    updateViewportTelemetry();
  }

  function initTheme() {
    let saved = null;
    try {
      saved = window.localStorage.getItem("zf-portfolio-theme");
    } catch (_) {
      saved = null;
    }
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          window.localStorage.setItem("zf-portfolio-theme", next);
        } catch (_) {
          // Ignore storage restrictions in private browsing modes
        }
      });
    }
  }

  function initMobileMenu() {
    if (!menuBtn || !primaryNav) return;
    menuBtn.addEventListener("click", function () {
      const open = primaryNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        primaryNav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initProjectFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".project-card");
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const filter = btn.getAttribute("data-filter") || "all";
        buttons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        cards.forEach(function (card) {
          const category = card.getAttribute("data-category");
          const visible = filter === "all" || category === filter;
          card.classList.toggle("is-hidden", !visible);
        });
      });
    });
  }

  function updateViewportTelemetry() {
    const vpEl = document.getElementById("net-viewport");
    if (!vpEl) return;
    const theme = root.getAttribute("data-theme") || "light";
    vpEl.textContent = window.innerWidth + "×" + window.innerHeight + " px · " + theme;
  }

  function updateNetworkTelemetry() {
    const originEl = document.getElementById("net-origin");
    const protoEl = document.getElementById("net-protocol");
    const timingEl = document.getElementById("net-timing");

    if (originEl) {
      const proto = window.location.protocol.replace(":", "").toUpperCase();
      const host = window.location.hostname || "local-preview";
      originEl.textContent = proto + " · " + host;
    }

    const navEntries = performance.getEntriesByType
      ? performance.getEntriesByType("navigation")
      : [];
    const nav = navEntries && navEntries.length ? navEntries[0] : null;

    if (protoEl) {
      const nextHop = nav && nav.nextHopProtocol ? nav.nextHopProtocol : "http/1.1 or h2";
      protoEl.textContent = nextHop + (window.isSecureContext ? " (TLS verified)" : " (local)");
    }

    if (timingEl) {
      if (nav) {
        const dnsMs = Math.max(0, nav.domainLookupEnd - nav.domainLookupStart).toFixed(1);
        const ttfbMs = Math.max(0, nav.responseStart - nav.requestStart).toFixed(1);
        const domMs = Math.max(0, nav.domContentLoadedEventEnd - nav.startTime).toFixed(1);
        timingEl.textContent = "DNS " + dnsMs + " ms · TTFB " + ttfbMs + " ms · DOM " + domMs + " ms";
      } else {
        timingEl.textContent = "Navigation Timing API unavailable";
      }
    }
    updateViewportTelemetry();
  }

  initTheme();
  initMobileMenu();
  initProjectFilters();

  window.addEventListener("load", function () {
    // Allow loadEventEnd and nextHopProtocol to settle
    window.setTimeout(updateNetworkTelemetry, 50);
  });
  window.addEventListener("resize", updateViewportTelemetry);
})();
