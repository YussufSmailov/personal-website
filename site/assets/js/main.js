/*
 * main.js — shared behaviour for every page.
 *  - i18n: swaps text marked with data-i18n / data-i18n-attr (textContent only, no innerHTML)
 *  - header: mobile menu, sticky shadow, theme toggle, language switcher
 *  - motion: reveal-on-scroll, counters, rotating roles (reduced-motion aware)
 * English is the source language and is read from the HTML itself.
 */
(function () {
  "use strict";

  var SUPPORTED = ["en", "kk", "ru", "it"];
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentLang = window.__YS_LANG || "en";
  var originals = { text: new Map(), attr: new Map() };

  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  /* ---------------------------------------------------------------- i18n */
  function captureOriginals() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      originals.text.set(el, el.textContent);
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var map = {};
      parseAttrSpec(el.getAttribute("data-i18n-attr")).forEach(function (pair) {
        map[pair[0]] = el.getAttribute(pair[0]);
      });
      originals.attr.set(el, map);
    });
  }

  function parseAttrSpec(spec) {
    return (spec || "").split(";").map(function (part) {
      var i = part.indexOf(":");
      return i > 0 ? [part.slice(0, i).trim(), part.slice(i + 1).trim()] : null;
    }).filter(Boolean);
  }

  /** Returns the string for key in the active language, or null to keep English. */
  function lookup(key) {
    if (currentLang === "en") return null;
    var dict = window.I18N && window.I18N[currentLang];
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    if (window.console) console.warn("[i18n] missing key", currentLang, key);
    return null;
  }

  /** Public helper used by scripts that build strings (announcements, roles). */
  function t(key) {
    var v = lookup(key);
    if (v !== null) return v;
    var el = document.querySelector('[data-i18n="' + key + '"]');
    return el && originals.text.has(el) ? originals.text.get(el) : key;
  }

  function applyLanguage() {
    originals.text.forEach(function (orig, el) {
      var v = lookup(el.getAttribute("data-i18n"));
      el.textContent = v !== null ? v : orig;
    });
    originals.attr.forEach(function (origMap, el) {
      parseAttrSpec(el.getAttribute("data-i18n-attr")).forEach(function (pair) {
        var v = lookup(pair[1]);
        el.setAttribute(pair[0], v !== null ? v : origMap[pair[0]]);
      });
    });
    root.setAttribute("lang", currentLang);
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === currentLang));
    });
    updateInternalLinks();
    document.dispatchEvent(new CustomEvent("ys:lang", { detail: currentLang }));
  }

  /** Keep ?lang= on internal links so the choice survives even if storage is blocked. */
  function updateInternalLinks() {
    document.querySelectorAll("a[href]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (!/^\/?[a-z0-9-]+\.html/i.test(href)) return;
      var parts = href.split("#");
      var path = parts[0].split("?")[0];
      var hash = parts[1] ? "#" + parts[1] : "";
      a.setAttribute("href", currentLang === "en" ? path + hash : path + "?lang=" + currentLang + hash);
    });
  }

  function setLanguage(code) {
    if (SUPPORTED.indexOf(code) === -1 || code === currentLang) return;
    window.__YS_loadDict(code).then(function (ok) {
      if (!ok && code !== "en") { console.warn("[i18n] dictionary failed to load:", code); return; }
      currentLang = code;
      safeSet("ys-lang", code);
      try {
        var url = new URL(window.location.href);
        if (code === "en") url.searchParams.delete("lang"); else url.searchParams.set("lang", code);
        window.history.replaceState(null, "", url.toString());
      } catch (e) { /* ignore */ }
      applyLanguage();
      announce(t("ui.langChanged"));
    });
  }

  /* Screen-reader announcement region */
  var liveRegion;
  function announce(msg) {
    if (!liveRegion) {
      liveRegion = document.createElement("div");
      liveRegion.className = "sr-only";
      liveRegion.setAttribute("aria-live", "polite");
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = "";
    window.setTimeout(function () { liveRegion.textContent = msg; }, 60);
  }

  /* -------------------------------------------------------------- header */
  function initHeader() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-nav");

    function onScroll() { header && header.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function closeMenu(returnFocus) {
      if (!toggle) return;
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      if (returnFocus) toggle.focus();
    }
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("is-open", !open);
        if (!open) {
          // Wait one frame so the menu is visible before moving focus into it.
          window.requestAnimationFrame(function () { var first = nav.querySelector("a"); first && first.focus(); });
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) closeMenu(true);
      });
      nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { closeMenu(false); }); });
      // Close the menu when keyboard focus leaves it, so Tab never lands in hidden content.
      nav.addEventListener("focusout", function (e) {
        if (nav.classList.contains("is-open") && e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget !== toggle) closeMenu(false);
      });
      window.addEventListener("resize", function () { if (window.innerWidth > 860) closeMenu(false); });
    }

    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () { setLanguage(b.getAttribute("data-lang")); });
    });

    var themeBtn = document.querySelector(".theme-toggle");
    if (themeBtn) {
      var sync = function () { themeBtn.setAttribute("aria-pressed", String(root.getAttribute("data-theme") === "dark")); };
      sync();
      themeBtn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        safeSet("ys-theme", next);
        sync();
      });
    }

    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* -------------------------------------------------------------- motion */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  function initCounters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;
    function run(el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (reduceMotion) { el.textContent = String(target); return; }
      var start = null, dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { io.observe(el); });
  }

  function initRoles() {
    var target = document.querySelector("[data-roles] .role");
    var source = document.querySelectorAll("#role-source [data-i18n]");
    if (!target || !source.length) return;
    var idx = 0, timer = null;
    function roles() { return Array.prototype.map.call(source, function (el) { return el.textContent; }); }
    function show(text) { target.textContent = text; }
    // Types each role once, then stops on the first one (WCAG 2.2.2: no endless motion).
    function typeCycle() {
      var list = roles(), word = list[idx % list.length], i = 0, deleting = false;
      window.clearTimeout(timer);
      (function tick() {
        if (!deleting) {
          i++; show(word.slice(0, i));
          if (i >= word.length) {
            if (idx >= list.length) return;            // full cycle done: rest on role 1
            deleting = true; timer = window.setTimeout(tick, 2200); return;
          }
          timer = window.setTimeout(tick, 55);
        } else {
          i--; show(word.slice(0, i));
          if (i <= 0) { idx++; word = roles()[idx % list.length]; deleting = false; timer = window.setTimeout(tick, 350); return; }
          timer = window.setTimeout(tick, 28);
        }
      })();
    }
    if (reduceMotion) {
      show(roles()[0]);
      document.addEventListener("ys:lang", function () { show(roles()[0]); });
      return;
    }
    typeCycle();
    document.addEventListener("ys:lang", function () { idx = 0; typeCycle(); });
  }

  /* ---------------------------------------------------------------- boot */
  function start() {
    captureOriginals();
    initHeader();
    (window.__YS_dictReady || Promise.resolve(true)).then(function () {
      applyLanguage();
      root.classList.remove("i18n-loading");
      initRoles();
    });
    initReveal();
    initCounters();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
