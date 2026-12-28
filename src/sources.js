import { markCommentable } from "./feedback.js";
import { t } from "./i18n/index.js";

const CATEGORY_KEYS = {
  statistical_data_europe: "js.catEurope",
  statistical_data_usa: "js.catUsa",
  global_and_scientific_benchmarks: "js.catGlobal",
  regenerative_agronomy_practitioners: "js.catRegen",
  australian_soil_research: "js.catSoil",
  ai_and_knowledge_tools: "js.catAi",
};

function categoryLabel(category) {
  return CATEGORY_KEYS[category] ? t(CATEGORY_KEYS[category]) : category;
}

const sourceState = {
  filter: "all",
  query: "",
  items: [],
};

function flattenCatalog(catalog) {
  return Object.values(catalog).flat();
}

function matchesFilter(item) {
  if (sourceState.filter === "all") return true;
  if (sourceState.filter === "used") return item.used_in_project === true;
  if (sourceState.filter === "further") return item.used_in_project !== true;
  return item.category === sourceState.filter;
}

function matchesQuery(item) {
  const q = sourceState.query.trim().toLowerCase();
  if (!q) return true;
  const hay = [item.name, item.organization_or_author, item.what_it_covers, item.region, categoryLabel(item.category)]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function renderSources() {
  const host = document.getElementById("source-list");
  const count = document.getElementById("source-count");
  if (!host) return;
  const visible = sourceState.items.filter((item) => matchesFilter(item) && matchesQuery(item));
  if (count) {
    count.textContent = visible.length === 1
      ? t("js.sourcesOne")
      : t("js.sourcesMany", { n: visible.length });
  }
  if (!visible.length) {
    host.innerHTML = `<p class="note">${t("js.noSources")}</p>`;
    return;
  }
  host.innerHTML = visible.map((item) => {
    const used = item.used_in_project
      ? `<span class="badge badge-used">${t("js.usedInModel")}</span>`
      : `<span class="badge">${t("js.furtherReading")}</span>`;
    return `<article class="source-card" data-commentable data-comment-id="source-${escapeAttr(item.name)}" data-comment-title="${escapeAttr(item.name)}">
      <p class="source-meta">
        <span class="badge">${escapeHtml(item.region)}</span>
        ${used}
        <span class="badge">${escapeHtml(categoryLabel(item.category))}</span>
      </p>
      <h3><a href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name)}</a></h3>
      <p class="source-org">${escapeHtml(item.organization_or_author)}</p>
      <p>${escapeHtml(item.what_it_covers)}</p>
    </article>`;
  }).join("");
  markCommentable();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}

export async function initSources() {
  const res = await fetch("/data/sources-catalog.json");
  if (!res.ok) throw new Error("Could not load sources-catalog.json");
  const catalog = await res.json();
  sourceState.items = flattenCatalog(catalog);
  const search = document.getElementById("source-search");
  if (search) {
    search.addEventListener("input", () => {
      sourceState.query = search.value;
      renderSources();
    });
  }
  document.querySelectorAll("[data-source-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sourceState.filter = btn.dataset.sourceFilter;
      document.querySelectorAll("[data-source-filter]").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      renderSources();
    });
  });
  renderSources();
  return sourceState.items.length;
}

export function refreshSources() {
  if (!sourceState.items.length) return;
  renderSources();
}
