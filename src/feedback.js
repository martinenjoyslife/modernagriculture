import { t } from "./i18n/index.js";

const GITHUB_ISSUES = "https://api.github.com/repos/martinenjoyslife/modernagriculture/issues?labels=reader-feedback&state=all&per_page=30";
const GITHUB_NEW = "https://github.com/martinenjoyslife/modernagriculture/issues/new";
const MAILTO = "mailto:enjoyslife+modernag@mail.grokbot.com";
const OWNER = "martinenjoyslife";

const COMMENTABLE = [
  "main section[id]",
  "main h2",
  "main h3",
  ".kpi",
  ".kpis",
  ".bars",
  ".map-frame",
  ".table-wrap",
  ".panel",
  ".downloads",
  ".source-card",
  ".stack",
  ".feedback-card",
].join(",");

const point = {
  active: false,
  hot: null,
};

function currentRegionLabel() {
  const pressed = document.querySelector('[data-region][aria-pressed="true"]');
  return pressed && pressed.dataset.region === "usa" ? "USA" : "Europe";
}

function regionDisplay(region) {
  return region === "USA" || region === "usa" ? t("js.regionUsa") : t("js.regionEurope");
}

function $(id) {
  return document.getElementById(id);
}

function clip(text, max = 280) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trim() + "...";
}

function nearestHeading(el) {
  if (el.matches("h2, h3")) return el;
  let node = el;
  while (node && node !== document.body) {
    let prev = node.previousElementSibling;
    while (prev) {
      if (prev.matches("h2, h3")) return prev;
      const inner = prev.querySelector("h3, h2");
      if (inner) return inner;
      prev = prev.previousElementSibling;
    }
    node = node.parentElement;
    if (node && node.matches("section[id]")) {
      return node.querySelector("h2, h1") || node;
    }
  }
  return el.closest("section[id]");
}

function sectionInfo(el) {
  const section = el.closest("section[id]") || el;
  const heading = nearestHeading(el);
  const own = el.matches(".kpi, .source-card, .map-frame, .bars, .table-wrap, .panel, .downloads")
    ? clip(el.innerText || "", 80)
    : "";
  const title = (el.dataset.commentTitle || own || (heading && heading.textContent) || section.id || t("js.page")).trim();
  const id = el.id || section.id || "page";
  return { title, id: el.dataset.commentId || id, sectionId: section.id || id };
}

function excerptFrom(el) {
  const selected = window.getSelection && String(window.getSelection()).trim();
  if (selected) return clip(selected, 400);
  const text = el.innerText || el.textContent || "";
  return clip(text, 320);
}

export function markCommentable() {
  document.querySelectorAll(COMMENTABLE).forEach((el) => {
    if (el.closest(".drawer, .point-fab, .point-banner, .point-tip, header, footer")) return;
    el.setAttribute("data-commentable", "");
    if (!el.dataset.commentId) {
      const info = sectionInfo(el);
      el.dataset.commentId = info.id;
    }
    if (!el.dataset.commentTitle) {
      el.dataset.commentTitle = sectionInfo(el).title;
    }
  });
}

function formValues(prefix) {
  const category = document.querySelector(`input[name="${prefix}-category"]:checked`);
  return {
    region: $(`${prefix}-region`).value,
    section: $(`${prefix}-section`).value.trim() || t("js.helpSection"),
    sectionId: prefix === "drawer" ? $("drawer-section-id").textContent.trim() : $("help-section-id").value,
    quote: $(`${prefix}-quote`).value.trim(),
    category: category ? category.value : "Correction",
    message: $(`${prefix}-message`).value.trim(),
    name: $(`${prefix}-name`).value.trim(),
    location: $(`${prefix}-location`).value.trim(),
  };
}

function shortSummary(values) {
  const source = values.message || values.quote || values.section;
  return clip(source, 72) || t("js.readerNote");
}

function issueTitle(values) {
  return `[${values.region}] ${values.section}: ${shortSummary(values)}`;
}

function issueBody(values) {
  const lines = [
    `Region: ${values.region}`,
    `Section: ${values.section}`,
    `Section ID: ${values.sectionId}`,
    `Category: ${values.category}`,
    "",
    "Pinned quote/context:",
    values.quote || "(none)",
    "",
    "Comment:",
    values.message || "(no message yet)",
  ];
  if (values.name) lines.push("", `Name: ${values.name}`);
  if (values.location) lines.push(`Location: ${values.location}`);
  return lines.join("\n");
}

function githubUrl(values) {
  const params = new URLSearchParams({
    labels: "reader-feedback",
    title: issueTitle(values),
    body: issueBody(values),
  });
  return `${GITHUB_NEW}?${params.toString()}`;
}

function mailtoUrl(values) {
  const params = new URLSearchParams({
    subject: issueTitle(values),
    body: issueBody(values),
  });
  return `${MAILTO}?${params.toString()}`;
}

function formattedMessage(values) {
  return `Subject: ${issueTitle(values)}\n\n${issueBody(values)}`;
}

function syncFormLinks(prefix) {
  const values = formValues(prefix);
  const github = $(`${prefix}-github`);
  const email = $(`${prefix}-email`);
  if (github) github.href = githubUrl(values);
  if (email) email.href = mailtoUrl(values);
}

function bindForm(prefix) {
  const form = $(`${prefix}-form`);
  if (!form) return;
  form.addEventListener("input", () => syncFormLinks(prefix));
  form.addEventListener("change", () => syncFormLinks(prefix));
  form.addEventListener("submit", (event) => event.preventDefault());
  const copy = $(`${prefix}-copy`);
  if (copy) {
    copy.addEventListener("click", async () => {
      const values = formValues(prefix);
      const text = formattedMessage(values);
      const status = $(`${prefix}-status`);
      try {
        await navigator.clipboard.writeText(text);
        if (status) {
          status.hidden = false;
          status.textContent = t("js.copied");
        }
      } catch {
        if (status) {
          status.hidden = false;
          status.textContent = t("js.copyFailed");
        }
      }
    });
  }
  const github = $(`${prefix}-github`);
  const email = $(`${prefix}-email`);
  [github, email].forEach((link) => {
    if (!link) return;
    link.addEventListener("click", (event) => {
      const values = formValues(prefix);
      if (!values.message) {
        event.preventDefault();
        const status = $(`${prefix}-status`);
        if (status) {
          status.hidden = false;
          status.textContent = t("js.writeMessage");
        }
        $(`${prefix}-message`).focus();
        return;
      }
      syncFormLinks(prefix);
    });
  });
  syncFormLinks(prefix);
}

function setRegionFields(regionLabel) {
  ["help-region", "drawer-region"].forEach((id) => {
    const el = $(id);
    if (el) el.value = regionLabel;
  });
  syncFormLinks("help");
  syncFormLinks("drawer");
}

function openDrawer(payload) {
  $("drawer-region").value = payload.region;
  $("drawer-section").value = payload.section;
  $("drawer-section-id").textContent = payload.sectionId;
  $("drawer-quote").value = payload.quote;
  $("drawer-message").value = "";
  $("comment-drawer").hidden = false;
  $("drawer-backdrop").hidden = false;
  document.body.classList.add("drawer-open");
  syncFormLinks("drawer");
  $("drawer-message").focus();
}

function closeDrawer() {
  $("comment-drawer").hidden = true;
  $("drawer-backdrop").hidden = true;
  document.body.classList.remove("drawer-open");
}

function setHot(el) {
  if (point.hot && point.hot !== el) point.hot.classList.remove("is-hot");
  point.hot = el;
  if (el) el.classList.add("is-hot");
}

function stopPointMode() {
  point.active = false;
  document.body.classList.remove("point-mode");
  $("point-banner").hidden = true;
  $("point-tip").hidden = true;
  $("point-fab").setAttribute("aria-pressed", "false");
  setHot(null);
}

function startPointMode() {
  point.active = true;
  document.body.classList.add("point-mode");
  $("point-banner").hidden = false;
  $("point-fab").setAttribute("aria-pressed", "true");
  markCommentable();
}

function togglePointMode() {
  if (point.active) stopPointMode();
  else startPointMode();
}

function targetFromEvent(event) {
  const el = event.target.closest("[data-commentable]");
  if (!el) return null;
  if (el.closest(".drawer, header, .point-fab, .point-banner")) return null;
  return el;
}

function parseIssueBody(body) {
  const text = String(body || "");
  const grab = (label) => {
    const match = text.match(new RegExp(`^${label}:\\s*(.+)$`, "m"));
    return match ? match[1].trim() : "";
  };
  const quoteMatch = text.match(/Pinned quote\/context:\n([\s\S]*?)\n\nComment:/);
  const commentMatch = text.match(/Comment:\n([\s\S]*?)(?:\n\nName:|\nLocation:|$)/);
  return {
    region: grab("Region"),
    section: grab("Section"),
    sectionId: grab("Section ID"),
    category: grab("Category"),
    quote: quoteMatch ? quoteMatch[1].trim() : "",
    comment: commentMatch ? commentMatch[1].trim() : text.trim(),
    name: grab("Name"),
    location: grab("Location"),
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderFeed(items) {
  const host = $("feedback-feed");
  if (!host) return;
  if (!items.length) {
    host.innerHTML = `<p class="feed-empty">${t("js.noNotes")}</p>`;
    return;
  }
  host.innerHTML = items.map((item) => {
    const replies = (item.replies || []).map((reply) => `
      <div class="feedback-reply">
        <p class="feedback-reply-label">${escapeHtml(reply.author || "Martin Reiter")}</p>
        <p>${escapeHtml(reply.body)}</p>
      </div>`).join("");
    return `<article class="feedback-card" data-commentable data-comment-id="note-${escapeHtml(item.id)}" data-comment-title="${escapeHtml(item.section || t("js.publicNote"))}">
      <p class="source-meta">
        ${item.region ? `<span class="badge">${escapeHtml(regionDisplay(item.region))}</span>` : ""}
        ${item.section ? `<span class="badge">${escapeHtml(item.section)}</span>` : ""}
        ${item.category ? `<span class="badge">${escapeHtml(item.category)}</span>` : ""}
      </p>
      ${item.quote ? `<blockquote>${escapeHtml(item.quote)}</blockquote>` : ""}
      <p>${escapeHtml(item.comment)}</p>
      <p class="note">${escapeHtml(item.name || t("js.aReader"))}${item.location ? ", " + escapeHtml(item.location) : ""}${item.url ? ` · <a href="${escapeHtml(item.url)}">${escapeHtml(t("js.openGithub"))}</a>` : ""}</p>
      ${replies}
    </article>`;
  }).join("");
}

async function loadGithubNotes() {
  const res = await fetch(GITHUB_ISSUES, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error("GitHub notes unavailable");
  const issues = await res.json();
  const notes = [];
  for (const issue of issues) {
    if (issue.pull_request) continue;
    const parsed = parseIssueBody(issue.body);
    const replies = [];
    if (issue.comments > 0) {
      const commentsRes = await fetch(issue.comments_url, { headers: { Accept: "application/vnd.github+json" } });
      if (commentsRes.ok) {
        const comments = await commentsRes.json();
        comments.forEach((comment) => {
          replies.push({
            author: comment.user && comment.user.login === OWNER ? "Martin Reiter" : (comment.user && comment.user.login) || t("js.reply"),
            body: comment.body,
          });
        });
      }
    }
    notes.push({
      id: "gh-" + issue.number,
      region: parsed.region,
      section: parsed.section || issue.title,
      sectionId: parsed.sectionId,
      category: parsed.category,
      quote: parsed.quote === "(none)" ? "" : parsed.quote,
      comment: parsed.comment,
      name: parsed.name || (issue.user && issue.user.login) || t("js.aReader"),
      location: parsed.location,
      url: issue.html_url,
      createdAt: issue.created_at,
      replies,
    });
  }
  return notes;
}

async function loadStaticNotes() {
  try {
    const res = await fetch("/data/feedback.json");
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.comments || []);
    return list.map((item, index) => ({
      id: item.id || "email-" + index,
      region: item.region || "",
      section: item.section || "",
      sectionId: item.sectionId || "",
      category: item.category || "",
      quote: item.quote || "",
      comment: item.comment || item.message || "",
      name: item.name || t("js.aReader"),
      location: item.location || "",
      url: item.url || "",
      createdAt: item.createdAt || "",
      replies: item.reply ? [{ author: "Martin Reiter", body: item.reply }] : (item.replies || []),
    }));
  } catch {
    return [];
  }
}

let lastFeed = [];

export function refreshFeedback() {
  renderFeed(lastFeed);
  markCommentable();
}

export async function loadFeedbackFeed() {
  const [githubNotes, staticNotes] = await Promise.all([
    loadGithubNotes().catch(() => []),
    loadStaticNotes(),
  ]);
  const seen = new Set(githubNotes.map((item) => item.id));
  const merged = githubNotes.concat(staticNotes.filter((item) => !seen.has(item.id)));
  merged.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  lastFeed = merged;
  renderFeed(merged);
  markCommentable();
}

export function initFeedback() {
  markCommentable();
  bindForm("help");
  bindForm("drawer");
  setRegionFields(currentRegionLabel());

  $("point-fab").addEventListener("click", togglePointMode);
  $("help-point").addEventListener("click", () => {
    startPointMode();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("drawer-close").addEventListener("click", closeDrawer);
  $("drawer-backdrop").addEventListener("click", closeDrawer);

  document.addEventListener("mousemove", (event) => {
    if (!point.active) return;
    const tip = $("point-tip");
    const target = targetFromEvent(event);
    setHot(target);
    if (!target) {
      tip.hidden = true;
      return;
    }
    tip.hidden = false;
    tip.style.left = Math.min(event.clientX + 14, window.innerWidth - 180) + "px";
    tip.style.top = Math.min(event.clientY + 16, window.innerHeight - 40) + "px";
  });

  document.addEventListener("click", (event) => {
    if (!point.active) return;
    if (event.target.closest("#point-fab, #help-point, #comment-drawer, #drawer-backdrop, header, .point-banner")) return;
    const target = targetFromEvent(event);
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    const info = sectionInfo(target);
    openDrawer({
      region: currentRegionLabel(),
      section: info.title,
      sectionId: info.sectionId,
      quote: excerptFrom(target),
    });
    stopPointMode();
  }, true);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!$("comment-drawer").hidden) closeDrawer();
      else if (point.active) stopPointMode();
    }
  });

  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-region]");
    if (!btn) return;
    setRegionFields(btn.dataset.region === "usa" ? "USA" : "Europe");
  });

  loadFeedbackFeed();
}
