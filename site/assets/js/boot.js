/*
 * boot.js — runs synchronously in <head> before the page paints.
 * Decides language and theme early to avoid a flash of the wrong
 * language/colours, and starts loading the needed dictionary.
 */
(function () {
  "use strict";
  var SUPPORTED = ["en", "kk", "ru", "it"];
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage blocked: ignore */ }
  }

  // 1) Language: ?lang= → saved choice → browser language → English
  var lang = null;
  try {
    var param = new URLSearchParams(window.location.search).get("lang");
    if (param && SUPPORTED.indexOf(param) !== -1) { lang = param; safeSet("ys-lang", param); }
  } catch (e) { /* old browser */ }
  if (!lang) {
    var saved = safeGet("ys-lang");
    if (saved && SUPPORTED.indexOf(saved) !== -1) lang = saved;
  }
  if (!lang) {
    var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    lang = SUPPORTED.indexOf(nav) !== -1 ? nav : "en";
  }
  root.setAttribute("lang", lang);
  window.__YS_LANG = lang;

  // 2) Theme: saved choice → OS preference
  var theme = safeGet("ys-theme");
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  root.setAttribute("data-theme", theme);

  // 3) Dictionary: English lives in the HTML itself; other languages are loaded.
  window.I18N = window.I18N || {};
  // Resolve dictionaries relative to this script, so pages served at any depth (404) still find them.
  var me = document.currentScript && document.currentScript.src;
  var i18nBase = me ? me.replace(/js\/boot\.js.*$/, "i18n/") : "assets/i18n/";
  window.__YS_loadDict = function (code) {
    return new Promise(function (resolve) {
      if (code === "en" || window.I18N[code]) { resolve(true); return; }
      var s = document.createElement("script");
      s.src = i18nBase + code + ".js?v=1.0.1";
      s.async = false;
      s.onload = function () { resolve(!!window.I18N[code]); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
  };
  if (lang !== "en") {
    root.classList.add("i18n-loading");
    // Never keep content hidden for long, even if the dictionary fails.
    window.setTimeout(function () { root.classList.remove("i18n-loading"); }, 1500);
  }
  window.__YS_dictReady = window.__YS_loadDict(lang);
})();
