/* Shine Harbor — shared page interactions */
(function () {
  "use strict";

  // ---- Year ----
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // ---- Nav: scrolled state + mobile menu ----
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");
  var panel = document.getElementById("navPanel");

  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 30) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  if (nav) {
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function closeMenu() {
    if (nav) nav.classList.remove("open");
    document.body.style.overflow = "";
    if (burger) burger.setAttribute("aria-expanded", "false");
  }
  if (burger) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      document.body.style.overflow = open ? "hidden" : "";
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  if (panel) {
    panel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", function () { if (window.innerWidth > 900) closeMenu(); });

  // ---- Accordions (locations + FAQ): single-open per group ----
  document.querySelectorAll(".acc__head").forEach(function (head) {
    head.addEventListener("click", function () {
      var item = head.closest(".acc__item");
      var group = head.closest(".acc");
      var willOpen = !item.classList.contains("open");
      if (group && willOpen) {
        group.querySelectorAll(".acc__item.open").forEach(function (other) {
          if (other !== item) {
            other.classList.remove("open");
            var oh = other.querySelector(".acc__head");
            if (oh) oh.setAttribute("aria-expanded", "false");
          }
        });
      }
      item.classList.toggle("open", willOpen);
      head.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  });

  // Observe visibility only: never capture wheel/touch input or move the page.
  if (window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var fadeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('fade-pending');
        fadeObserver.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
    function prepareFades() {
      // Animate individual content blocks, keeping large section backgrounds visible.
      document.querySelectorAll('h1,h2,h3,h4,p,main img,main iframe,main article,main details,.svc,.page-grid>a,.location-services__grid>a,.service-process__grid>article,.hero__ctas,.page-btn,.foot-cta .btn,.footer__brand,.foot-col,.footer__bottom,.proof-bar').forEach(function (el) {
        if (el.dataset.fadeReady || el.closest('.nav, .nav__panel')) return;
        el.dataset.fadeReady = 'true';
        el.classList.add('fade-item', 'fade-pending');
        fadeObserver.observe(el);
      });
    }
    prepareFades();
    // Shared headers, footers and FAQs may be inserted after initial parsing.
    new MutationObserver(function (records) {
      if (records.some(function (record) { return record.addedNodes.length; })) prepareFades();
    }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('focusin', function (event) {
      var el = event.target;
      while (el && el !== document.body) {
        el.classList.remove('fade-pending');
        el = el.parentElement;
      }
    });
  }
})();
