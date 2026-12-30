/* 3rdGen Rescue — shared interactions, checkout routing and privacy-light analytics. */
(function () {
  "use strict";

  // Reveal animations only hide content once JS is running; without JS everything stays visible.
  document.documentElement.classList.add("js");

  var cfg = window.TGR_CONFIG || {};
  var params = new URLSearchParams(window.location.search);
  var isAdmin = params.get("admin") === "1" || params.get("nobot") === "1";
  try {
    if (isAdmin) sessionStorage.setItem("tgr_admin", "1");
    if (sessionStorage.getItem("tgr_admin") === "1") isAdmin = true;
  } catch (e) { /* private mode */ }

  var base = (cfg.COUNTER_BASE || "").replace(/\/$/, "");
  var ns = cfg.COUNTER_NAMESPACE || "";

  function track(name) {
    if (isAdmin || !base || !ns || !name) return;
    var url = base + "/hit/" + ns + "/" + encodeURIComponent(name);
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url);
      } else {
        fetch(url, { mode: "no-cors", keepalive: true }).catch(function () {});
      }
    } catch (e) { /* analytics must never break the page */ }
  }

  function slugForPage() {
    var path = window.location.pathname.replace(/\/+$/, "");
    if (!path || path === "/index.html") return "home";
    var last = path.split("/").pop() || "page";
    last = last.replace(/\.html$/, "");
    if (last === "index") {
      var parts = path.split("/").filter(Boolean);
      last = parts.length > 1 ? parts[parts.length - 2] : "home";
    }
    return last.toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, 48);
  }

  window.TGR = { track: track, isAdmin: isAdmin, config: cfg };

  // ---- Pageview ---------------------------------------------------------
  if (!isAdmin && base && ns) {
    track("view-all");
    track("view-" + slugForPage());
  }

  // ---- Mobile navigation ------------------------------------------------
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  // ---- Waitlist / launch modal ------------------------------------------
  var dialog = document.getElementById("waitlist-dialog");
  var interestField = document.getElementById("waitlist-interest");
  var dialogTitle = document.getElementById("waitlist-title");
  var dialogCopy = document.getElementById("waitlist-copy");
  var lastFocus = null;

  var copyByInterest = {
    kit: {
      title: "The Rescue Kit checkout is being switched on now.",
      copy: "Leave your email and we'll send the Rescue Kit link the moment it is live. No spam — just the link you asked for."
    },
    review: {
      title: "Founding diagnostic slots are opening now.",
      copy: "Leave your email and we'll send the checkout link as soon as the next Remote Diagnostic Review slot opens. No spam — just the link you asked for."
    },
    followup: {
      title: "Follow-Up Review checkout is being switched on now.",
      copy: "Leave your email and we'll send the Follow-Up Review link as soon as it is live. Existing review customers are first in line."
    },
    waitlist: {
      title: "Get the launch link.",
      copy: "Leave your email and we'll send the checkout link the moment the next founding slot opens. No spam — just the link you asked for."
    }
  };

  function openModal(interest) {
    if (!dialog) {
      window.location.href = "mailto:devonivey@gmail.com?subject=3rdGen%20Rescue%20launch%20list";
      return;
    }
    var interestKey = interest || "review";
    lastFocus = document.activeElement;
    if (interestField) interestField.value = interestKey;
    var copy = copyByInterest[interestKey] || copyByInterest.waitlist;
    if (dialogTitle) dialogTitle.textContent = copy.title;
    if (dialogCopy) dialogCopy.textContent = copy.copy;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
      var email = dialog.querySelector('input[type="email"]');
      if (email) setTimeout(function () { email.focus(); }, 60);
    } else {
      dialog.setAttribute("open", "");
    }
  }
  function closeModal() {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }
  if (dialog) {
    dialog.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", closeModal);
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) closeModal();
    });
  }
  document.querySelectorAll("[data-open-waitlist]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      openModal(btn.getAttribute("data-open-waitlist") || "waitlist");
    });
  });

  var waitlistForm = document.getElementById("waitlist-form");
  if (waitlistForm) {
    waitlistForm.addEventListener("submit", function () {
      track("evt-waitlist-submit");
    });
  }

  // ---- Checkout buttons (delegated so wizard results work too) ----------
  // data-checkout="kit|review|followup" on an <a> or <button>.
  // If the matching Payhip URL is configured, the element becomes a real link.
  // If not, it opens the launch-list modal instead of a dead URL.
  function checkoutUrl(kind) {
    return cfg["PAYHIP_" + String(kind || "").toUpperCase() + "_URL"] || "";
  }
  function hydrateCheckout(root) {
    (root || document).querySelectorAll("a[data-checkout]").forEach(function (el) {
      var kind = (el.getAttribute("data-checkout") || "").toLowerCase();
      var url = checkoutUrl(kind);
      if (url) el.setAttribute("href", url); else el.setAttribute("href", "#");
    });
  }
  hydrateCheckout(document);
  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-checkout]") : null;
    if (!el) return;
    var kind = (el.getAttribute("data-checkout") || "").toLowerCase();
    var url = checkoutUrl(kind);
    if (url) {
      track("evt-checkout-" + kind + "-click");
      if (el.tagName === "A" && el.getAttribute("href") === url) {
        return; // let the browser follow the real Payhip link
      }
      e.preventDefault();
      window.location.href = url;
    } else {
      e.preventDefault();
      openModal(kind);
    }
  });
  window.TGR.hydrateCheckout = hydrateCheckout;

  // ---- Generic tracked links/buttons ------------------------------------
  document.querySelectorAll("[data-track]").forEach(function (el) {
    el.addEventListener("click", function () {
      track(el.getAttribute("data-track"));
    });
  });

  // ---- Scroll reveal ----------------------------------------------------
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  // ---- Toast helper -----------------------------------------------------
  var toastTimer = null;
  window.TGR.toast = function (message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 4200);
  };
})();
