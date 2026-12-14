/* Noah Lee · personal site
 * Vanilla JS: scroll reveal, header state, hero parallax, counters,
 * timeline progress, active nav, mobile menu, figure dialogs, contact form.
 */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };

  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Stagger children ---------- */
  $$("[data-stagger]").forEach(function (parent) {
    Array.prototype.forEach.call(parent.children, function (child, i) {
      if (!child.hasAttribute("data-reveal")) child.setAttribute("data-reveal", "");
      child.style.setProperty("--d", i * 110 + "ms");
    });
  });

  /* ---------- Counters ---------- */
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target) || reduceMotion) return;
    var start = null;
    var duration = 1600;
    el.textContent = "0";
    function frame(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$("[data-reveal]");
  function reveal(el) {
    el.classList.add("is-visible");
    $$("[data-count]", el).concat(el.hasAttribute("data-count") ? [el] : []).forEach(runCounter);
  }
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Scroll-linked effects ---------- */
  var header = $(".site-header");
  var progress = $(".scroll-progress");
  var heroBg = $(".hero__bg");
  var heroInner = $(".hero__inner");
  var timeline = $(".timeline");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var vh = window.innerHeight;
    var max = root.scrollHeight - vh;

    header.classList.toggle("is-solid", y > vh * 0.75 - 80);
    if (progress) progress.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);

    if (!reduceMotion && y < vh * 1.2) {
      if (heroBg) heroBg.style.transform = "translate3d(0," + (y * 0.35).toFixed(1) + "px,0)";
      if (heroInner) {
        heroInner.style.transform = "translate3d(0," + (y * 0.18).toFixed(1) + "px,0)";
        heroInner.style.opacity = Math.max(0, 1 - y / (vh * 0.75)).toFixed(3);
      }
    }

    if (timeline && !reduceMotion) {
      var r = timeline.getBoundingClientRect();
      var p = (vh * 0.65 - r.top) / r.height;
      timeline.style.setProperty("--tl", Math.min(1, Math.max(0, p)).toFixed(4));
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Active nav link ---------- */
  var navLinks = $$(".site-nav a[href^='#']");
  if ("IntersectionObserver" in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        var link = byId[entry.target.id];
        if (link) { link.classList.add("is-active"); link.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id], #top").forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = $(".nav-toggle");
  function setMenu(open) {
    root.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  if (toggle) {
    toggle.addEventListener("click", function () { setMenu(!root.classList.contains("nav-open")); });
    navLinks.forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.matchMedia("(min-width: 1001px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }

  /* ---------- Figure dialogs ---------- */
  $$("[data-dialog]").forEach(function (btn) {
    var dlg = doc.getElementById(btn.getAttribute("data-dialog"));
    if (!dlg || typeof dlg.showModal !== "function") return;
    btn.addEventListener("click", function () { dlg.showModal(); });
  });
  $$("dialog.lightbox").forEach(function (dlg) {
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
    });
  });

  /* ---------- Publications toggle ---------- */
  var pubBtn = $("#pub-toggle");
  var pubList = $("#pub-list");
  if (pubBtn && pubList) {
    var total = $$(".pub", pubList).length;
    var label = $("span", pubBtn);
    label.textContent = "Show all " + total;
    pubBtn.addEventListener("click", function () {
      var expanded = pubList.classList.toggle("is-expanded");
      pubBtn.setAttribute("aria-expanded", String(expanded));
      label.textContent = expanded ? "Show fewer" : "Show all " + total;
      if (expanded) {
        $$(".pub--extra", pubList).forEach(function (el, i) {
          el.style.setProperty("--d", i * 60 + "ms");
          requestAnimationFrame(function () { el.classList.add("is-visible"); });
        });
      } else {
        pubList.scrollIntoView({ block: "start" });
      }
    });
  }

  /* ---------- Contact form → Google Form ---------- */
  var form = $("#contact-form");
  if (form && window.fetch) {
    var status = $(".form__status", form);
    var fallback = form.action.replace(/formResponse$/, "viewform");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form__status";
      if ($("#f-website", form).value) return; // honeypot: silently drop bots
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var body = new URLSearchParams();
      $$("[name^='entry.']", form).forEach(function (f) { body.append(f.name, f.value.trim()); });

      form.classList.add("is-sending");
      status.textContent = "Sending…";
      fetch(form.action, { method: "POST", mode: "no-cors", body: body })
        .then(function () {
          form.reset();
          status.classList.add("is-ok");
          status.textContent = "Thanks! Your message was sent. I'll get back to you soon.";
        })
        .catch(function () {
          status.classList.add("is-error");
          status.innerHTML = 'Something went wrong. Please try the <a href="' + fallback + '" target="_blank" rel="noopener">Google Form</a> directly.';
        })
        .then(function () { form.classList.remove("is-sending"); });
    });
  }
})();
