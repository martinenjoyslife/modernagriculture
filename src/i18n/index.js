import en from "./en.js";
import de from "./de.js";
import it from "./it.js";
import es from "./es.js";
import fr from "./fr.js";

export const LANGS = ["en", "de", "it", "es", "fr"];
export const LANG_META = {
  en: { code: "EN", name: "English" },
  de: { code: "DE", name: "Deutsch" },
  it: { code: "IT", name: "Italiano" },
  es: { code: "ES", name: "Español" },
  fr: { code: "FR", name: "Français" },
};

const CATALOGS = { en, de, it, es, fr };
const STORAGE_KEY = "modernagriculture-lang";

let current = "en";
const listeners = new Set();

function normalize(value) {
  const lang = String(value || "").trim().toLowerCase();
  return LANGS.includes(lang) ? lang : "";
}

export function detectLang() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = normalize(params.get("lang"));
  if (fromUrl) return fromUrl;
  try {
    const stored = normalize(localStorage.getItem(STORAGE_KEY));
    if (stored) return stored;
  } catch {
    /* private mode */
  }
  return "en";
}

export function getLang() {
  return current;
}

export function t(key, vars) {
  const table = CATALOGS[current] || en;
  let text = table[key] ?? en[key] ?? key;
  if (vars) {
    Object.entries(vars).forEach(([name, value]) => {
      text = text.replaceAll("{" + name + "}", String(value ?? ""));
    });
  }
  return text;
}

export function tx(key, fallback) {
  const table = CATALOGS[current] || en;
  return table[key] ?? en[key] ?? fallback ?? key;
}

function persist(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  const url = new URL(window.location.href);
  if (lang === "en") url.searchParams.delete("lang");
  else url.searchParams.set("lang", lang);
  const next = url.pathname + url.search + url.hash;
  window.history.replaceState(null, "", next);
}

function applyMeta() {
  document.documentElement.lang = current;
  document.title = t("meta.title");
  document.querySelectorAll("[data-i18n-content]").forEach((el) => {
    el.setAttribute("content", t(el.getAttribute("data-i18n-content")));
  });
}

export function applyStatic(root = document) {
  root.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.getAttribute("data-i18n-html"));
  });
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    if (el.closest("[data-i18n-html]")) return;
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  root.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria-label")));
  });
  root.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    el.setAttribute("alt", t(el.getAttribute("data-i18n-alt")));
  });
  const helpSection = document.getElementById("help-section");
  if (helpSection && (!helpSection.value || helpSection.dataset.i18nDefault === "1" || helpSection.value === helpSection.defaultValue)) {
    helpSection.value = t("js.helpSection");
    helpSection.defaultValue = helpSection.value;
    helpSection.dataset.i18nDefault = "1";
  }
  applyMeta();
  syncSwitcher();
}

function syncSwitcher() {
  const code = document.getElementById("lang-code");
  if (code) code.textContent = LANG_META[current].code;
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.lang === current));
  });
  const btn = document.getElementById("lang-btn");
  if (btn) btn.setAttribute("aria-label", t("js.language") + ": " + LANG_META[current].name);
}

export function setLang(lang, { notify = true } = {}) {
  const next = normalize(lang) || "en";
  current = next;
  persist(next);
  applyStatic();
  if (notify) listeners.forEach((fn) => fn(next));
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function closeMenu() {
  const menu = document.getElementById("lang-menu");
  const btn = document.getElementById("lang-btn");
  if (menu) menu.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function openMenu() {
  const menu = document.getElementById("lang-menu");
  const btn = document.getElementById("lang-btn");
  if (menu) menu.hidden = false;
  if (btn) btn.setAttribute("aria-expanded", "true");
}

export function initI18n() {
  current = detectLang();
  persist(current);
  applyStatic();

  const wrap = document.getElementById("lang-switch");
  const btn = document.getElementById("lang-btn");
  const menu = document.getElementById("lang-menu");
  if (!wrap || !btn || !menu) return;

  btn.addEventListener("click", (event) => {
    event.stopPropagation();
    if (menu.hidden) openMenu();
    else closeMenu();
  });
  menu.addEventListener("click", (event) => {
    const option = event.target.closest("[data-lang]");
    if (!option) return;
    setLang(option.dataset.lang);
    closeMenu();
    btn.focus();
  });
  document.addEventListener("click", (event) => {
    if (!wrap.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

export function scenarioLabel(label) {
  const raw = String(label || "");
  if (/adverse/i.test(raw)) return t("js.scenarioAdverse");
  if (/favorable/i.test(raw) || /low.?land/i.test(raw)) return t("js.scenarioFavorable");
  if (/central/i.test(raw)) return t("js.scenarioCentral");
  return raw;
}
