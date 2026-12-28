import europe from "./data/europe-map.json";
import usaMap from "./data/usa-map.json";
import { initSources } from "./sources.js";
import { initFeedback, markCommentable } from "./feedback.js";
import { EUROPE_ZONES, QUIET_LABELS } from "./zones.js";

const FILES = [
  "v2-diet-and-land.csv",
  "v2-scenarios-sensitivity.csv",
  "v2-species-feed-omega3.csv",
  "v2-eurostat-regions.csv",
  "v2-eu-costs-and-cap.csv",
  "v2-ukraine-accession.csv",
  "usa-diet-and-land.csv",
  "usa-scenarios-sensitivity.csv",
  "usa-species-feed-omega3.csv",
  "usa-regions.csv",
  "usa-farm-bill-costs.csv",
];

const COUNTRY_REGION = {
  0: "R01", 1: "ANNEX_UK", 2: "R03", 3: "R08", 4: "R08", 5: "R02", 6: "R02", 7: "R02",
  8: "R04", 9: "ANNEX_CH_NO", 10: "R04", 11: "R09", 13: "R05", 14: "ANNEX_CH_NO",
  15: "R06", 16: "R06", 17: "R06", 18: "R07", 19: "R07", 20: "R10", 21: "R10",
  22: "R10", 23: "R10", 30: "R12", 31: "R11", 32: "R11", 34: "UA", 36: "R05",
  37: "R05", 38: "R05", 40: "R12", 41: "R12", 42: "R12",
  49: "ANNEX_UK", 50: "ANNEX_UK", 51: "ANNEX_UK",
};

const COUNTRY_ZONE = {
  1: "uk", 9: "switzerland", 14: "norway", 34: "ukraine",
  49: "uk", 50: "uk", 51: "uk",
};

const TODAY_FILL = {
  pasture: "#3f8a5c",
  arable: "#D68033",
  livestock: "#A85A22",
  mixed: "#5a8f6a",
  orchard: "#6b7f62",
  cereals: "#EC9A51",
  restore: "#7aa888",
  outside: "#F7F6F0",
  inactive: "#D9D9D9",
};
const TOMORROW_FILL = {
  pasture: "#0F804C",
  arable: "#D68033",
  mixed: "#085738",
  orchard: "#3d7a55",
  restore: "#009D55",
  cereals: "#EC9A51",
  outside: "#F7F6F0",
  inactive: "#D9D9D9",
};

const EU_SYSTEM = {
  R01: { today: "pasture", tomorrow: "pasture", todayText: "High-rain grass dairy and beef, with drained peat still in production.", tomorrowText: "Grass-fed dairy and beef on clover-rich pasture. Rewet 0.70 million hectares of drained peatland and uplands." },
  R02: { today: "livestock", tomorrow: "mixed", todayText: "Hyper-intensive pig, poultry and dairy farms, with drained peat polders.", tomorrowText: "Exit factory pig, poultry and dairy. Rewet drained peat polders and cut nitrogen runoff." },
  R03: { today: "mixed", tomorrow: "arable", todayText: "Paris Basin cereals, Brittany pig and poultry, Massif Central pasture, and southern vineyards including Bordeaux.", tomorrowText: "Breadbasket cereals and legumes with fertility leys. Brittany leaves pig and poultry confinement. Pasture dairy and beef stay on the wetter west." },
  R04: { today: "mixed", tomorrow: "mixed", todayText: "Dense livestock, arable crops, and about 1.5 million hectares of biogas maize. Spruce plantations sit mostly outside farmland.", tomorrowText: "Retire biogas maize, rewet peatlands, and keep food crops and pasture. Convert spruce to mixed Dauerwald outside agricultural land." },
  R05: { today: "livestock", tomorrow: "mixed", todayText: "Denmark factory pork, about 30 million pigs a year, plus Baltic arable and peat.", tomorrowText: "Denmark leaves factory pork. Baltic peatland and boreal wetland are restored." },
  R06: { today: "pasture", tomorrow: "pasture", todayText: "Short-season oats, rye and forage dairy, with spruce and pine monocultures.", tomorrowText: "Oats, rye and ley-based dairy. Rewet peat. Convert spruce and pine to mixed forestry." },
  R07: { today: "arable", tomorrow: "arable", todayText: "Central European grain, potato, rapeseed, apple and pasture dairy.", tomorrowText: "Cereal, legume and potato rotations with pasture dairy. Rewild northern peat and sandy soils." },
  R08: { today: "orchard", tomorrow: "orchard", todayText: "Dehesa and montado, irrigated winter vegetables, olives, and eucalyptus or pine blocks. Iberico pork stays a regional specialty.", tomorrowText: "Expand dehesa and montado. Rain-fed olives and almonds. Grazed firebreaks. Hard aquifer caps in the dry south." },
  R09: { today: "mixed", tomorrow: "mixed", todayText: "Po Valley factory pigs and dairy, plus olives, fruit, vegetables, durum wheat and alpine pasture.", tomorrowText: "Po Valley leaves factory pig and dairy smog. Hay-fed dairy, rice, legumes, olives and alpine pasture remain." },
  R10: { today: "arable", tomorrow: "arable", todayText: "Pannonian chernozem cereals, oilseeds and pasture livestock.", tomorrowText: "Organic cereals, legumes, pumpkin and sunflower, with pasture livestock." },
  R11: { today: "mixed", tomorrow: "mixed", todayText: "Hay meadows, smallholder mosaics, cereals and sunflower.", tomorrowText: "Keep biodiverse meadows and smallholder mosaics. Rebuild soil organic matter." },
  R12: { today: "orchard", tomorrow: "orchard", todayText: "Rain-fed olives, sheep and goats, pulses, citrus and winter vegetables.", tomorrowText: "Rain-fed organic olives, durum wheat, citrus and winter vegetables inside basin water caps." },
  UA: { today: "cereals", tomorrow: "arable", todayText: "Steppe and forest-steppe wheat, maize, sunflower, soy and rapeseed. Continental Ukraine grows no olives and no rice.", tomorrowText: "Food cereals, legumes and oilseeds, with fertility leys for export dairy and beef. Olives and rice stay at 0.00 million hectares." },
  ANNEX_UK: { today: "mixed", tomorrow: "mixed", todayText: "Eastern England cereals, rapeseed, sugar beet and vegetables. Welsh and Scottish sheep. Deep peat in the Fens.", tomorrowText: "Keep pasture, mixed farms and peat restoration. UK farmland stays in this Europe map and outside the EU totals." },
  ANNEX_CH_NO: { today: "pasture", tomorrow: "pasture", todayText: "Alpine and fjord dairy, sheep and hay meadows.", tomorrowText: "Keep alpine and northern pasture. Swiss and Norwegian farmland stays in this Europe map and outside the EU totals." },
};

const US_SYSTEM = {
  US01: { today: "arable", tomorrow: "arable" },
  US02: { today: "pasture", tomorrow: "pasture" },
  US03: { today: "livestock", tomorrow: "pasture" },
  US04: { today: "orchard", tomorrow: "orchard" },
  US05: { today: "livestock", tomorrow: "mixed" },
  US06: { today: "livestock", tomorrow: "pasture" },
  US07: { today: "pasture", tomorrow: "mixed" },
  US08: { today: "pasture", tomorrow: "pasture" },
};

const state = {
  region: "europe",
  scope: "eu27",
  scenario: "Central",
  view: "tomorrow",
  selected: "ireland",
  wartime: false,
  overlay: true,
  data: null,
};

const EU_MARKERS = [
  [1, 446, 574, "Netherlands, Flanders, Denmark and northwest Germany"],
  [2, 300, 690, "Brittany"],
  [3, 530, 790, "Po Valley"],
  [4, 340, 830, "Catalonia and Aragon"],
  [5, 576, 699, "Spruce conversion in Austria, Germany and Czechia"],
  [6, 140, 800, "Galicia, Portugal and Iberian firebreaks"],
  [7, 320, 920, "Almeria, Donana and the dry south"],
  [8, 900, 680, "Ukrainian Steppe"],
  [9, 234, 489, "Irish peatlands"],
];

const $ = (id) => document.getElementById(id);
const plain = (value) => String(value ?? "").replaceAll("\u2014", ", ").replaceAll("\u2013", " to ").replaceAll("\u2212", "-");
const esc = (value) => plain(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const header = rows.shift();
  return rows.filter((r) => r.some((c) => c !== "")).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

function num(value, digits = 2) {
  if (value === "" || value == null) return "";
  const n = Number(value);
  if (!Number.isFinite(n)) return plain(value);
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function signed(value, digits = 2) {
  const n = Number(value);
  const text = num(Math.abs(n), digits);
  if (n > 0) return "+" + text;
  if (n < 0) return "-" + text;
  return text;
}

function pct(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return plain(value);
  return (n * 100).toLocaleString("en-US", { maximumFractionDigits: 0 }) + "%";
}

function table(headers, rows) {
  const head = headers.map((h) => `<th class="${h.num ? "num" : ""}">${esc(h.label)}</th>`).join("");
  const body = rows.map((row) => `<tr>${row.map((cell, i) => `<td class="${headers[i].num ? "num" : ""}">${esc(cell)}</td>`).join("")}</tr>`).join("");
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function scenarioRow() {
  const d = state.data;
  if (state.region === "usa") {
    const key = state.scenario === "Favorable" ? "Low_Land_Favorable" : state.scenario === "Adverse" ? "High_Land_Adverse" : "Central";
    return d.usaScenarios.find((r) => r.scenario_key === key);
  }
  if (state.scope === "combined") {
    if (state.scenario === "Favorable") return null;
    const key = state.scenario === "Adverse" ? "EU_UA_High_Land_Adverse" : "EU_UA_Central";
    return d.euScenarios.find((r) => r.scenario_key === key);
  }
  const key = state.scenario === "Favorable" ? "Low_Land_Favorable" : state.scenario === "Adverse" ? "High_Land_Adverse" : "Central";
  return d.euScenarios.find((r) => r.scenario_key === key);
}

function renderKpis() {
  const row = scenarioRow();
  const host = $("kpis");
  if (!row) {
    host.innerHTML = `<div class="kpi"><b>No verified row</b><span>EU-27 + Ukraine has Central and Adverse rows only.</span></div>`;
    return;
  }
  if (state.region === "usa") {
    host.innerHTML = `
      <div class="kpi"><b>342.3M</b><span>people fed in the USA model</span></div>
      <div class="kpi"><b>${num(row.total_productive_mha)}M ha</b><span>${esc(row.scenario_label)} productive land, ${num(row.total_productive_mac)}M acres</span></div>
      <div class="kpi"><b>${signed(row.total_surplus_mha)}M ha</b><span>private surplus, ${signed(row.total_surplus_mac)}M acres</span></div>
      <div class="kpi"><b>2,273.0</b><span>kcal food plate, 94.5 g protein</span></div>`;
    return;
  }
  const people = state.scope === "combined" ? "488.18M" : "449.20M";
  host.innerHTML = `
    <div class="kpi"><b>${people}</b><span>people in the active Europe scope</span></div>
    <div class="kpi"><b>${num(row.total_productive_mha)}M ha</b><span>${esc(row.scenario_label)} productive land</span></div>
    <div class="kpi"><b>${signed(row.rewilding_mha)}M ha</b><span>surplus or deficit after the habitat reserve</span></div>
    <div class="kpi"><b>2,272.6</b><span>kcal food plate, 94.5 g protein</span></div>`;
}

function dietRows(rows, todayKey, eatenKey, suppliedKey) {
  return rows.filter((r) => r.record_type === "food").map((r) => [
    r.category,
    num(r[todayKey], 1),
    num(r[eatenKey], 1),
    num(r[suppliedKey], 2),
    signed(r.supply_change_pct, 1) + "%",
    num(r.v2_kcal_per_day, 2),
    num(r.v2_protein_g_per_day, 2),
  ]);
}

function renderDiet() {
  const eu = state.data.euDiet;
  const us = state.data.usaDiet;
  const headers = [
    { label: "Food" }, { label: "Today, edible supply g/day", num: true }, { label: "Tomorrow, eaten g/day", num: true },
    { label: "Tomorrow, supplied g/day", num: true }, { label: "Supply change", num: true },
    { label: "Tomorrow kcal/day", num: true }, { label: "Tomorrow protein g/day", num: true },
  ];
  const landHeaders = [
    { label: "Item" }, { label: "Primary output", num: true }, { label: "Basis" }, { label: "Land (M ha)", num: true }, { label: "Land type" },
  ];
  const landRows = (rows, landKey, outKey) => rows.filter((r) => r.record_type !== "total_diet").map((r) => [
    r.category, r[outKey], r.output_basis, r[landKey], r.land_type,
  ]);
  const euTotal = eu.find((r) => r.record_type === "total_diet");
  const usTotal = us.find((r) => r.record_type === "total_diet");
  const totalRow = (total) => ["Total food plate", "", "", "", "", total.v2_kcal_per_day, total.v2_protein_g_per_day];
  $("eu-diet").innerHTML = table(headers, dietRows(eu, "today_eu27_edible_supply_g_day", "v2_eu27_edible_eaten_g_day", "v2_eu27_edible_supplied_g_day").concat([totalRow(euTotal)]))
    + `<p class="note">Food plate total from the CSV: ${esc(euTotal.v2_kcal_per_day)} kcal and ${esc(euTotal.v2_protein_g_per_day)} g protein. Beer and wine add about 95 kcal a day and are disclosed separately. Dairy is the part-skim residual after butterfat removal, so butter is not counted twice. Cold-pressed virgin rapeseed oil is for cold salads only.</p>`
    + `<details><summary>Farm output and land from v2-diet-and-land.csv</summary>${table(landHeaders, landRows(eu, "central_eu27_land_mha", "central_eu27_primary_mt_yr"))}</details>`;
  $("us-diet").innerHTML = table(headers, dietRows(us, "today_us_edible_supply_g_day", "v2_us_edible_eaten_g_day", "v2_us_edible_supplied_g_day").concat([totalRow(usTotal)]))
    + `<p class="note">Food plate total from the CSV: ${esc(usTotal.v2_kcal_per_day)} kcal and ${esc(usTotal.v2_protein_g_per_day)} g protein. Beer and wine add about 95 kcal a day and are disclosed separately. Cooking oil is cold-pressed high-oleic sunflower oil. Cold-pressed virgin canola oil is for cold salads only.</p>`
    + `<details><summary>Farm output and land from usa-diet-and-land.csv</summary>${table(landHeaders, landRows(us, "central_us_land_mha", "central_us_primary_mt_yr"))}</details>`;
  const bars = (rows, todayKey, eatenKey) => {
    const pick = ["Beef (100% grass-fed & dairy-beef)", "Pork (outdoor/extensive heritage)", "Poultry meat (slow-growing pastured)", "Legumes (dry weight: lentils, peas, chickpeas, beans)", "Legumes (dry weight: pinto/black beans, lentils, peas, chickpeas)", "Seasonal vegetables (trimmed edible)"];
    const chosen = rows.filter((r) => pick.includes(r.category));
    const max = Math.max(...chosen.flatMap((r) => [Number(r[todayKey]) || 0, Number(r[eatenKey]) || 0]), 1);
    return chosen.map((r) => `<div class="bar-row pairbar"><span>${esc(r.category)}</span><div><div class="bar-track"><div class="bar-fill alt" style="width:${(Number(r[todayKey]) / max) * 100}%"></div></div><div class="bar-track"><div class="bar-fill" style="width:${(Number(r[eatenKey]) / max) * 100}%"></div></div></div><span>Today ${num(r[todayKey], 1)} g<br>Eaten ${num(r[eatenKey], 1)} g</span></div>`).join("");
  };
  $("eu-diet-bars").innerHTML = bars(eu, "today_eu27_edible_supply_g_day", "v2_eu27_edible_eaten_g_day");
  $("us-diet-bars").innerHTML = bars(us, "today_us_edible_supply_g_day", "v2_us_edible_eaten_g_day");
}

function renderScenarios() {
  const euHeaders = [
    { label: "Land use" }, { label: "EU-27 Favorable", num: true }, { label: "EU-27 Central", num: true },
    { label: "EU-27 Adverse", num: true }, { label: "EU-27 + Ukraine Central", num: true }, { label: "EU-27 + Ukraine Adverse", num: true },
  ];
  const keys = ["Low_Land_Favorable", "Central", "High_Land_Adverse", "EU_UA_Central", "EU_UA_High_Land_Adverse"];
  const by = Object.fromEntries(state.data.euScenarios.map((r) => [r.scenario_key, r]));
  const line = (label, field, digits = 2) => [label, ...keys.map((k) => by[k] ? num(by[k][field], digits) : "")];
  $("eu-scenario-table").innerHTML = table(euHeaders, [
    ["Population (millions)", "449.20", "449.20", "449.20", "488.18", "488.18"],
    ["Food loss", ...keys.map((k) => by[k] ? pct(by[k].loss_rate) : "")],
    line("Permanent grass yield (t DM/ha)", "grass_dm_t_ha", 1),
    line("Ley yield (t DM/ha)", "ley_dm_t_ha", 1),
    ["Fertility ley share", ...keys.map((k) => by[k] ? pct(by[k].ley_share) : "")],
    line("Organic cereal yield (t/ha)", "cereal_yield_t_ha", 1),
    line("Arable food, sugar and fiber (M ha)", "arable_food_mha"),
    line("Arable feed for pigs and poultry (M ha)", "mono_feed_mha"),
    line("Aquaculture feed (M ha)", "aqua_feed_mha"),
    line("Fertility leys (M ha)", "fertility_leys_mha"),
    line("Permanent crops (M ha)", "perm_crops_mha"),
    line("Total cropland (M ha)", "total_cropland_mha"),
    line("Cropland headroom (M ha)", "cropland_headroom_mha"),
    line("Permanent grassland used (M ha)", "perm_grass_used_mha"),
    line("Total productive land (M ha)", "total_productive_mha"),
    line("Usable land (M ha)", "usable_mha"),
    line("Surplus or deficit (M ha)", "rewilding_mha"),
    line("Habitat reserve (M ha)", "habitat_mha"),
    line("Total nature land (M ha)", "total_nature_mha"),
    line("Dairy cows (millions)", "dairy_cows_m"),
    line("Forage demand (M t DM)", "forage_dm_demand_w_buffer_mt", 1),
  ]);
  const us = Object.fromEntries(state.data.usaScenarios.map((r) => [r.scenario_key, r]));
  const usLine = (label, field, digits = 2) => [label, num(us.Low_Land_Favorable[field], digits), num(us.Central[field], digits), num(us.High_Land_Adverse[field], digits)];
  $("us-scenario-table").innerHTML = table(
    [{ label: "Land use" }, { label: "USA Favorable", num: true }, { label: "USA Central", num: true }, { label: "USA Adverse", num: true }],
    [
      ["Food loss", pct(us.Low_Land_Favorable.loss_rate), pct(us.Central.loss_rate), pct(us.High_Land_Adverse.loss_rate)],
      usLine("Humid pasture yield (t DM/ha)", "humid_grass_dm_t_ha", 1),
      usLine("Arid range yield (t DM/ha)", "arid_range_dm_t_ha", 2),
      usLine("Organic cereal yield (t/ha)", "cereal_yield_t_ha", 1),
      usLine("Arable food, sugar and fiber (M ha)", "arable_food_mha"),
      usLine("Pig and poultry feed (M ha)", "mono_feed_mha"),
      usLine("Aquaculture feed (M ha)", "aqua_feed_mha"),
      usLine("Fertility leys (M ha)", "fertility_leys_mha"),
      usLine("Permanent crops (M ha)", "perm_crops_mha"),
      usLine("Total cropland (M ha)", "total_cropland_mha"),
      usLine("Cropland headroom (M ha)", "cropland_headroom_mha"),
      usLine("Humid pasture used (M ha)", "humid_grass_used_mha"),
      usLine("Arid rangeland used (M ha)", "arid_range_used_mha"),
      usLine("Productive land (M ha)", "total_productive_mha"),
      usLine("Productive land (M acres)", "total_productive_mac"),
      usLine("Private surplus (M ha)", "total_surplus_mha"),
      usLine("Private surplus (M acres)", "total_surplus_mac"),
      usLine("Regenerative export cropland (M ha)", "regen_export_mha"),
      usLine("Dairy cows (millions)", "dairy_cows_m"),
    ],
  );
  renderLandBars();
  const row = scenarioRow();
  const warn = $("scenario-warning");
  if (!row) {
    warn.hidden = false;
    warn.textContent = "The verified files have no Favorable row for EU-27 + Ukraine. Choose Central or Adverse.";
  } else if (state.region === "europe" && (Number(row.cropland_headroom_mha) < 0 || Number(row.rewilding_mha) < 0)) {
    warn.hidden = false;
    warn.textContent = "This scenario does not fit. Cropland headroom is " + signed(row.cropland_headroom_mha) + " million hectares and the land balance is " + signed(row.rewilding_mha) + " million hectares.";
  } else {
    warn.hidden = true;
    warn.textContent = "";
  }
}

function renderLandBars() {
  const host = $("land-bars");
  const row = scenarioRow();
  if (!host) return;
  if (!row) { host.innerHTML = ""; return; }
  const parts = state.region === "usa"
    ? [
        ["Arable food", row.arable_food_mha, "#D68033"],
        ["Pig and poultry feed", row.mono_feed_mha, "#A85A22"],
        ["Aquaculture feed", row.aqua_feed_mha, "#085738"],
        ["Fertility leys", row.fertility_leys_mha, "#0F804C"],
        ["Permanent crops", row.perm_crops_mha, "#014B33"],
        ["Humid pasture", row.humid_grass_used_mha, "#0F804C"],
        ["Arid rangeland", row.arid_range_used_mha, "#3d7a55"],
      ]
    : [
        ["Arable food", row.arable_food_mha, "#D68033"],
        ["Pig and poultry feed", row.mono_feed_mha, "#A85A22"],
        ["Aquaculture feed", row.aqua_feed_mha, "#085738"],
        ["Fertility leys", row.fertility_leys_mha, "#0F804C"],
        ["Permanent crops", row.perm_crops_mha, "#014B33"],
        ["Permanent grassland", row.perm_grass_used_mha, "#0F804C"],
      ];
  const total = parts.reduce((sum, part) => sum + Number(part[1] || 0), 0) || 1;
  host.innerHTML = `<div class="stack" role="img" aria-label="Land split for the active scenario">${parts.map((part) => `<span style="width:${(Number(part[1]) / total) * 100}%;background:${part[2]}" title="${esc(part[0])}"></span>`).join("")}</div>`
    + `<div class="legend">${parts.map((part) => `<span><i class="swatch" style="background:${part[2]}"></i>${esc(part[0])} ${num(part[1])}M ha</span>`).join("")}</div>`;
}

function renderSpecies() {
  const headers = [
    { label: "Species" }, { label: "Output (Mt)", num: true }, { label: "Basis" }, { label: "Feed or forage ratio" },
    { label: "Forage offset" }, { label: "Net feed or DM (Mt)", num: true }, { label: "Land" }, { label: "Omega-6 to omega-3" }, { label: "Notes" },
  ];
  const rows = (list, outputKey) => list.map((r) => [r.species, r[outputKey], r.basis, r.central_fcr_or_dm_ratio, r.forage_offset_pct, r.net_feed_or_dm_mt, r.arable_feed_or_grass_mha, r.target_n6_n3_ratio, r.biosecurity_and_nutrition_notes]);
  $("eu-species").innerHTML = table(headers, rows(state.data.euSpecies, "eu27_primary_output_mt"));
  $("us-species").innerHTML = table(headers, rows(state.data.usaSpecies, "us_primary_output_mt"));
}

function renderRegions() {
  const eu = state.data.euRegions.filter((r) => r.region_id === "EU27_TOTAL" || String(r.region_id).startsWith("R") || String(r.region_id).startsWith("ANNEX"));
  $("eu-region-table").innerHTML = table(
    [{ label: "ID" }, { label: "Region" }, { label: "UAA (M ha)", num: true }, { label: "Habitat (M ha)", num: true }, { label: "Productive (M ha)", num: true }, { label: "Rewilding (M ha)", num: true }, { label: "Role" }],
    eu.map((r) => [r.region_id, r.region_name, r.uaa_mha, r.habitat_10pct_mha, r.central_productive_mha, r.central_rewilding_mha, r.agronomic_role_and_constraints]),
  ) + `<p class="note">United Kingdom, Switzerland and Norway are listed from the verified annex rows. Their land is not added to the EU-27 totals.</p>`;
  const us = state.data.usaRegions;
  $("us-region-table").innerHTML = table(
    [{ label: "ID" }, { label: "Region" }, { label: "UAA (M ha)", num: true }, { label: "UAA (M ac)", num: true }, { label: "Habitat (M ha)", num: true }, { label: "Productive (M ha)", num: true }, { label: "Surplus (M ha)", num: true }, { label: "Tomorrow" }],
    us.map((r) => [r.region_id, r.region_name, r.uaa_mha, r.uaa_mac, r.habitat_10pct_mha, r.central_productive_mha, r.central_surplus_mha, r.regenerative_shift]),
  );
  $("ua-table").innerHTML = table(
    [{ label: "Metric" }, { label: "Value", num: true }, { label: "Unit" }, { label: "Notes" }],
    state.data.ukraine.map((r) => [r.metric, r.value, r.unit, r.notes]),
  );
}

function yearTable(rows, amountKey) {
  const parsed = rows.map((r) => {
    const m = r.line_item.match(/Year (\d+).*Legacy ([\d.]+) \+ Regen ([\d.]+) \+ Transition ([\d.]+) \+ Nature\/Water ([\d.]+) \+ Reserve ([\d.]+)/);
    return m ? ["Year " + m[1], m[2], m[3], m[4], m[5], m[6], r[amountKey]] : [r.line_item, "", "", "", "", "", r[amountKey]];
  });
  return table(
    [{ label: "Year" }, { label: "Legacy", num: true }, { label: "Regenerative contracts", num: true }, { label: "Transition", num: true }, { label: "Nature and water", num: true }, { label: "Reserve", num: true }, { label: "Total", num: true }],
    parsed,
  );
}

function moneyTable(rows, amountKey, label) {
  return table(
    [{ label: "Line" }, { label: label, num: true }, { label: "Notes" }],
    rows.map((r) => [r.line_item, r[amountKey], r.notes]),
  );
}

function renderBudgets() {
  const eu = state.data.euCap;
  $("eu-cap-table").innerHTML = moneyTable(eu.filter((r) => r.record_type === "cap_destination" || r.record_type === "cap_total"), "eur_bn_per_yr", "EUR billion a year");
  $("eu-cap-years").innerHTML = yearTable(eu.filter((r) => r.record_type === "cap_10yr_schedule"), "eur_bn_per_yr");
  $("eu-cost-table").innerHTML = moneyTable(eu.filter((r) => ["input_saving", "new_cost", "net_cost"].includes(r.record_type)), "eur_bn_per_yr", "EUR billion a year");
  const us = state.data.usaBill;
  $("us-bill-table").innerHTML = table(
    [{ label: "Line" }, { label: "$38.8B case", num: true }, { label: "$26.7B floor", num: true }, { label: "Notes" }],
    us.filter((r) => r.record_type === "farm_bill_destination" || r.record_type === "farm_bill_total").map((r) => [r.line_item, r.usd_bn_per_yr_38_8b, r.usd_bn_per_yr_26_7b, r.notes]),
  );
  $("us-bill-years").innerHTML = yearTable(us.filter((r) => r.record_type === "farm_bill_10yr_schedule"), "usd_bn_per_yr_38_8b");
  $("us-cost-table").innerHTML = moneyTable(us.filter((r) => ["input_saving", "new_cost", "net_cost"].includes(r.record_type)), "usd_bn_per_yr_38_8b", "USD billion a year");
  const spend = [
    ["Basic income support, paid per hectare", "19.34"],
    ["Redistributive income support", "4.02"],
    ["Eco-schemes", "8.94"],
    ["Coupled support", "4.61"],
    ["Young farmers and cotton", "0.93"],
    ["Fruit, wine and other sectors", "1.78"],
    ["Agri-environment and animal welfare", "4.06"],
    ["Natural constraints", "2.22"],
    ["Farm and processing investments", "3.69"],
    ["Other rural development", "3.24"],
  ];
  const max = 19.34;
  $("eu-spend-bars").innerHTML = spend.map(([label, value]) => `<div class="bar-row"><span>${esc(label)}</span><div class="bar-track"><div class="bar-fill alt" style="width:${(Number(value) / max) * 100}%"></div></div><span>${value}</span></div>`).join("");
}

function regionRecord(id) {
  if (state.region === "usa") return state.data.usaRegions.find((r) => r.region_id === id);
  if (id === "UA") return null;
  return state.data.euRegions.find((r) => r.region_id === id);
}

function europeZone(id) {
  return europe.areas.find((area) => area.id === id);
}

function usaZone(id) {
  return (usaMap.areas || []).find((area) => area.id === id);
}

const COUNTRY_ZONE_NAMES = {
  uk: "United Kingdom",
  switzerland: "Switzerland",
  norway: "Norway",
};

function selectedEuropeMeta() {
  const area = europeZone(state.selected);
  const zone = EUROPE_ZONES[state.selected];
  if (zone) {
    const named = area || (COUNTRY_ZONE_NAMES[state.selected] ? { name: COUNTRY_ZONE_NAMES[state.selected] } : null);
    return { area: named, zone, regionId: zone.region };
  }
  if (EU_SYSTEM[state.selected]) return { area: null, zone: null, regionId: state.selected };
  return { area: europeZone("ireland"), zone: EUROPE_ZONES.ireland, regionId: "R01" };
}

function selectedUsaMeta() {
  const area = usaZone(state.selected) || usaZone("corn-belt");
  return { area, regionId: area.region };
}

function ukrainePanel(title, todayText, tomorrowText, note) {
  const u = Object.fromEntries(state.data.ukraine.map((r) => [r.metric, r]));
  const inModel = state.scope === "combined";
  return `<button class="sheet-close" type="button" data-sheet-close>Close</button><h3>${esc(title)}</h3>
    <p class="note">${inModel ? "Active in the EU-27 + Ukraine model. Regional figures stay on the full-territory Central allocation." : "Shown on the Europe map. The active model totals stay EU-27 until the switch adds Ukraine."}</p>
    <div class="pair"><div><strong>Today</strong><p>${esc(todayText)}</p></div><div><strong>Tomorrow</strong><p>${esc(tomorrowText)}</p></div></div>
    <p>Pre-war farmland ${esc(u["Ukraine pre-war UAA (FAOSTAT)"].value)} million hectares. War-accessible farmland ${esc(u["Ukraine war-accessible UAA (2026)"].value)} million hectares. Domestic productive land ${esc(u["Ukraine domestic productive land (Central)"].value)} million hectares. Export land ${esc(u["Ukraine regenerative export land (50% cropland headroom)"].value)} million hectares.</p>
    <p>Olive groves ${esc(u["Ukraine domestic olive groves"].value)} million hectares. Rice ${esc(u["Ukraine domestic rice area"].value)} million hectares.</p>
    <p class="note">${esc(note || "")}</p>
    <p class="note">${state.wartime ? "Wartime view: accessible farmland is 33.811 million hectares. About 6.50 million hectares were occupied and about 1.00 million hectares near the front line were unsafe. Domestic food takes priority over exports. The regional allocation stays full-territory. No contamination boundary is drawn." : "Peacetime view uses the full-territory allocation. Switch to the wartime view to see the accessible-land constraint."}</p>`;
}

function renderPanel() {
  const panel = $("region-panel");
  if (state.region === "usa") {
    const { area, regionId } = selectedUsaMeta();
    const row = regionRecord(regionId) || state.data.usaRegions.find((r) => r.region_id === "US01");
    const texasNote = area.id === "texas-gulf-plains"
      ? "The verified CSV names only the Texas Panhandle, under Prairie Gateway. The figures below are that Prairie Gateway row, not a whole-Texas total."
      : `${row.region_name}. Central scenario. Rainfall ${row.rainfall_mm} mm.`;
    panel.innerHTML = `<button class="sheet-close" type="button" data-sheet-close>Close</button><h3>${esc(area.name)}</h3>
      <p class="note">${esc(texasNote)}</p>
      <div class="pair"><div><strong>Today</strong><p>${esc(area.todayText)}</p></div><div><strong>Tomorrow</strong><p>${esc(area.tomorrowText)}</p></div></div>
      <p>Verified regional farmland ${esc(row.uaa_mha)} million hectares (${esc(row.uaa_mac)} million acres). Habitat ${esc(row.habitat_10pct_mha)} million hectares. Central productive land ${esc(row.central_productive_mha)} million hectares. Central surplus ${esc(row.central_surplus_mha)} million hectares.</p>
      <p class="note">${esc(row.current_crops)} ${esc(row.regenerative_shift)}</p>
      <p class="note">${esc(row.productivity_and_water_impact)}</p>
      <p class="note">Federal BLM and USFS grazing land, 92.27 million hectares, stays outside this private total.</p>`;
    return;
  }
  const { area, zone, regionId } = selectedEuropeMeta();
  if (regionId === "UA") {
    renderPanelUkraine(area, zone);
    return;
  }
  const row = regionRecord(regionId);
  const sys = EU_SYSTEM[regionId];
  if (!row || !sys) { panel.innerHTML = "<p>Select a farming region.</p>"; return; }
  const annex = String(regionId).startsWith("ANNEX");
  const todayText = zone ? zone.todayText : sys.todayText;
  const tomorrowText = zone ? zone.tomorrowText : sys.tomorrowText;
  const title = area ? area.name : row.region_name;
  panel.innerHTML = `<button class="sheet-close" type="button" data-sheet-close>Close</button><h3>${esc(title)}</h3>
    <p class="note">${esc(row.region_name)}. Central scenario.${annex ? " These verified annex figures stay outside the EU totals." : " Soil, climate and farming system first; the verified regional totals sit underneath."}</p>
    <div class="pair"><div><strong>Today</strong><p>${esc(todayText)}</p></div><div><strong>Tomorrow</strong><p>${esc(tomorrowText)}</p></div></div>
    ${area && area.note ? `<p class="note">${esc(area.note)}</p>` : ""}
    <p>Farmland ${esc(row.uaa_mha)} million hectares. Habitat ${esc(row.habitat_10pct_mha)}. Productive ${esc(row.central_productive_mha)}. Rewilding ${esc(row.central_rewilding_mha)}.</p>
    <p class="note">${esc(row.agronomic_role_and_constraints)}</p>
    <p class="note">${annex ? "No separate price forecast in the verified model." : "EU-27 average cost change: +25.5 billion euros a year. No separate regional price forecast."}</p>`;
}

function renderPanelUkraine(area, zone) {
  $("region-panel").innerHTML = ukrainePanel(
    area ? area.name : "Ukraine",
    zone ? zone.todayText : EU_SYSTEM.UA.todayText,
    zone ? zone.tomorrowText : EU_SYSTEM.UA.tomorrowText,
    area && area.note ? area.note : "",
  );
}

function fillFor(id, kind) {
  const palette = state.view === "today" ? TODAY_FILL : TOMORROW_FILL;
  if (kind === "outside") return palette.outside;
  const sys = state.region === "usa" ? US_SYSTEM[id] : EU_SYSTEM[id];
  if (!sys) return palette.outside;
  return palette[state.view === "today" ? sys.today : sys.tomorrow] || palette.mixed;
}

function zoneFill(zone) {
  const palette = state.view === "today" ? TODAY_FILL : TOMORROW_FILL;
  if (!zone) return palette.mixed;
  return palette[state.view === "today" ? zone.today : zone.tomorrow] || palette.mixed;
}

function bindRegion(path, id) {
  path.setAttribute("data-region", id);
  path.setAttribute("tabindex", "0");
  path.setAttribute("role", "button");
  path.style.cursor = "pointer";
  const preview = () => {
    state.selected = id;
    paintSelection();
    renderPanel();
    if (window.matchMedia("(max-width: 860px)").matches) $("region-panel").classList.add("open");
  };
  path.addEventListener("mouseenter", preview);
  path.addEventListener("focus", preview);
  path.addEventListener("click", preview);
  path.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); preview(); } });
}

function paintSelection() {
  document.querySelectorAll("#map-frame path[data-region]").forEach((path) => {
    const on = path.getAttribute("data-region") === state.selected;
    path.setAttribute("stroke", on ? "#111111" : "rgba(247,246,240,0.7)");
    path.setAttribute("stroke-width", on ? "1.8" : "0.45");
  });
}

function svgEl(name) {
  return document.createElementNS("http://www.w3.org/2000/svg", name);
}

function activeEuropeIds() {
  return new Set(Object.values(COUNTRY_REGION));
}

function europeZoneActive(area) {
  if (area.inset) return false;
  return Boolean(EUROPE_ZONES[area.id]);
}

function renderEuropeMap() {
  const host = $("map-frame");
  const svg = svgEl("svg");
  svg.setAttribute("viewBox", `0 0 ${europe.w} ${europe.h}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Europe farming geography, " + state.view + " view, Central scenario");
  const active = activeEuropeIds();
  const defs = svgEl("defs");
  const clip = svgEl("clipPath");
  clip.setAttribute("id", "eu-scope-clip");
  europe.countries.forEach((d, i) => {
    const id = COUNTRY_REGION[i];
    if (!id || !active.has(id)) return;
    const path = svgEl("path");
    path.setAttribute("d", d);
    path.setAttribute("fill-rule", "evenodd");
    clip.append(path);
  });
  defs.append(clip);
  svg.append(defs);

  europe.countries.forEach((d, i) => {
    const id = COUNTRY_REGION[i] || "";
    const path = svgEl("path");
    path.setAttribute("d", d);
    path.setAttribute("fill-rule", "evenodd");
    if (!id || !active.has(id)) {
      path.setAttribute("fill", TODAY_FILL.outside);
    } else {
      path.setAttribute("fill", fillFor(id));
    }
    path.setAttribute("stroke", "none");
    svg.append(path);
  });

  const zones = svgEl("g");
  zones.setAttribute("clip-path", "url(#eu-scope-clip)");
  europe.countries.forEach((d, i) => {
    const zoneId = COUNTRY_ZONE[i];
    if (!zoneId) return;
    const path = svgEl("path");
    path.setAttribute("d", d);
    path.setAttribute("fill", zoneFill(EUROPE_ZONES[zoneId]));
    path.setAttribute("fill-rule", "evenodd");
    path.setAttribute("fill-opacity", "0.92");
    bindRegion(path, zoneId);
    zones.append(path);
  });
  europe.areas
    .filter((area) => europeZoneActive(area))
    .slice()
    .sort((a, b) => (a.z || 0) - (b.z || 0))
    .forEach((area) => {
      const zone = EUROPE_ZONES[area.id];
      const path = svgEl("path");
      path.setAttribute("d", area.d);
      path.setAttribute("fill", zoneFill(zone));
      path.setAttribute("fill-rule", "evenodd");
      path.setAttribute("fill-opacity", "0.92");
      bindRegion(path, area.id);
      zones.append(path);
    });
  [["switzerland", 9], ["norway", 14]].forEach(([zoneId, index]) => {
    const path = svgEl("path");
    path.setAttribute("d", europe.countries[index]);
    path.setAttribute("fill", "transparent");
    path.setAttribute("fill-rule", "evenodd");
    bindRegion(path, zoneId);
    zones.append(path);
  });
  svg.append(zones);

  europe.countries.forEach((d) => {
    const border = svgEl("path");
    border.setAttribute("d", d);
    border.setAttribute("fill", "none");
    border.setAttribute("stroke", "rgba(17,17,17,0.22)");
    border.setAttribute("stroke-width", "0.55");
    border.setAttribute("fill-rule", "evenodd");
    border.setAttribute("pointer-events", "none");
    svg.append(border);
  });

  (europe.labels || []).forEach((lab) => {
    const text = svgEl("text");
    text.setAttribute("x", String(lab.x));
    text.setAttribute("y", String(lab.y));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-size", "11");
    text.setAttribute("letter-spacing", "0.08em");
    text.setAttribute("font-family", "Libre Franklin, sans-serif");
    text.setAttribute("fill", QUIET_LABELS.has(lab.name) ? "rgba(102,102,102,0.38)" : "rgba(17,17,17,0.48)");
    text.setAttribute("pointer-events", "none");
    text.textContent = lab.name;
    svg.append(text);
  });

  europe.areas.filter((area) => area.inset).forEach((area) => {
    const zone = EUROPE_ZONES[area.id];
    const [x1, y1, x2, y2] = area.b;
    const box = svgEl("rect");
    box.setAttribute("x", String(x1 - 8));
    box.setAttribute("y", String(y1 - 8));
    box.setAttribute("width", String(x2 - x1 + 16));
    box.setAttribute("height", String(y2 - y1 + 28));
    box.setAttribute("fill", "#FFFFFF");
    box.setAttribute("stroke", "#D9D9D9");
    svg.append(box);
    const path = svgEl("path");
    path.setAttribute("d", area.d);
    path.setAttribute("fill", zoneFill(zone));
    path.setAttribute("fill-rule", "evenodd");
    bindRegion(path, area.id);
    svg.append(path);
    const label = svgEl("text");
    label.setAttribute("x", String((x1 + x2) / 2));
    label.setAttribute("y", String(y2 + 14));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("font-size", "16");
    label.setAttribute("font-family", "Libre Franklin, sans-serif");
    label.setAttribute("fill", "#111111");
    label.textContent = area.name;
    svg.append(label);
  });

  if (state.overlay) {
    EU_MARKERS.forEach(([n, x, y, title]) => {
      const g = svgEl("g");
      g.setAttribute("pointer-events", "none");
      const c = svgEl("circle");
      c.setAttribute("cx", String(x));
      c.setAttribute("cy", String(y));
      c.setAttribute("r", "11");
      c.setAttribute("fill", "#085738");
      const t = svgEl("text");
      t.setAttribute("x", String(x));
      t.setAttribute("y", String(y + 4));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("font-size", "12");
      t.setAttribute("font-family", "Libre Franklin, sans-serif");
      t.setAttribute("fill", "#F7F6F0");
      t.textContent = String(n);
      g.append(c, t);
      const tip = svgEl("title");
      tip.textContent = title;
      g.append(tip);
      svg.append(g);
    });
  }
  host.replaceChildren(svg);
  paintSelection();
}

function renderUsaMap() {
  const host = $("map-frame");
  const svg = svgEl("svg");
  svg.setAttribute("viewBox", `0 89 ${usaMap.w} 431`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "United States farming geography, " + state.view + " view");
  const defs = svgEl("defs");
  const clip = svgEl("clipPath");
  clip.setAttribute("id", "usa-clip");
  usaMap.states.forEach((st) => {
    const path = svgEl("path");
    path.setAttribute("d", st.d);
    clip.append(path);
  });
  defs.append(clip);
  svg.append(defs);

  usaMap.states.forEach((st) => {
    const path = svgEl("path");
    path.setAttribute("d", st.d);
    const region = st.region || (st.name === "Texas" ? "US03" : "");
    path.setAttribute("fill", region ? fillFor(region) : "#D9D9D9");
    path.setAttribute("fill-opacity", region ? "0.72" : "1");
    path.setAttribute("stroke", "none");
    svg.append(path);
  });

  const zones = svgEl("g");
  zones.setAttribute("clip-path", "url(#usa-clip)");
  (usaMap.areas || []).forEach((area) => {
    const path = svgEl("path");
    path.setAttribute("d", area.d);
    path.setAttribute("fill", zoneFill(area));
    path.setAttribute("fill-opacity", "0.94");
    bindRegion(path, area.id);
    zones.append(path);
  });
  svg.append(zones);

  usaMap.states.forEach((st) => {
    const border = svgEl("path");
    border.setAttribute("d", st.d);
    border.setAttribute("fill", "none");
    border.setAttribute("stroke", "rgba(17,17,17,0.20)");
    border.setAttribute("stroke-width", "0.55");
    border.setAttribute("pointer-events", "none");
    svg.append(border);
  });
  host.replaceChildren(svg);
  paintSelection();
}

function renderLegend() {
  const items = state.region === "usa"
    ? (state.view === "today"
      ? [["pasture", "Pasture and rangeland"], ["arable", "Corn, soy and other arable"], ["livestock", "Feedlots and confinement belts"], ["orchard", "Fruit, nuts and winter vegetables"], ["mixed", "Mixed farms"]]
      : [["pasture", "Rotational pasture and rangeland"], ["arable", "Food grains, legumes and leys"], ["mixed", "Silvopasture and mixed farms"], ["orchard", "Orchards under water caps"]])
    : (state.view === "today"
      ? [["pasture", "Pasture and dairy"], ["arable", "Arable crops"], ["livestock", "Intensive livestock"], ["mixed", "Mixed farming"], ["orchard", "Orchards and groves"], ["cereals", "Steppe cereals"], ["restore", "Peat, wetland and dry restoration ground"]]
      : [["pasture", "Pasture and dairy"], ["arable", "Mixed arable and leys"], ["mixed", "Mixed regenerative"], ["orchard", "Orchards and silvopasture"], ["restore", "Rewetted peat, wetland and restored slopes"]]);
  const palette = state.view === "today" ? TODAY_FILL : TOMORROW_FILL;
  $("map-legend").innerHTML = items.map(([k, label]) => `<span><i class="swatch" style="background:${palette[k]}"></i>${label}</span>`).join("")
    + (state.region === "usa"
      ? `<span><i class="swatch" style="background:${TODAY_FILL.outside}"></i>Outside the mapped farmland</span>`
      : `<span><i class="swatch" style="background:${TODAY_FILL.outside}"></i>Outside Europe</span>`);
}

function renderMap() {
  if (state.region === "usa") renderUsaMap();
  else renderEuropeMap();
  renderLegend();
  renderPanel();
  $("map-note").textContent = state.region === "usa"
    ? "Central scenario. The map follows farming country: Corn Belt loess, the Great Plains, Pacific valleys, the Delta, Appalachian hills and the arid West. State borders are drawn only for orientation. Click a geographic zone to see its Today and Tomorrow story and the verified usa-regions.csv totals. Alaska and Hawaii are outside this map. Federal BLM and USFS grazing land stays outside the private total."
    : "Central scenario. The map follows climate, soil, topography and farming system across Europe, including the United Kingdom, Switzerland, Norway and Ukraine. Country borders are drawn only for orientation. Click a geographic zone to see its Today and Tomorrow story and the verified Eurostat, annex or Ukraine regional totals. The Azores and Canary Islands are drawn in the inset and belong to Iberia."
      + (state.wartime ? " Wartime accessible Ukrainian farmland is 33.811 million hectares. No contamination boundary is drawn." : "");
}

function renderUkraineCap() {
  const host = $("ua-cap");
  if (!host || !state.data) return;
  const show = state.region === "europe" && state.scope === "combined";
  host.hidden = !show;
  if (!show) { host.innerHTML = ""; return; }
  const rows = state.data.ukraine.filter((r) => r.section === "cap_accession" || r.section === "pooled" || r.metric.includes("olive") || r.metric.includes("rice"));
  host.innerHTML = `<h3>Ukraine and the CAP</h3>`
    + table(
      [{ label: "Metric" }, { label: "Value", num: true }, { label: "Unit" }, { label: "Notes" }],
      rows.map((r) => [r.metric, r.value, r.unit, r.notes]),
    );
}

function renderDownloads() {
  const files = FILES.filter((name) => state.region === "usa" ? name.startsWith("usa-") : name.startsWith("v2-"));
  $("downloads").innerHTML = files.map((name) => `<a href="/data/${name}" download>${name}</a>`).join("");
}

function syncControls() {
  document.querySelectorAll(".region-switch [data-region]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.region === state.region)));
  document.querySelectorAll(".scope-switch [data-scope]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.scope === state.scope)));
  document.querySelectorAll("[data-scenario]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.scenario === state.scenario));
    btn.disabled = state.region === "europe" && state.scope === "combined" && btn.dataset.scenario === "Favorable";
  });
  document.querySelectorAll("[data-view]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.view === state.view)));
  document.querySelectorAll("[data-war]").forEach((btn) => btn.setAttribute("aria-pressed", String((btn.dataset.war === "war") === state.wartime)));
  document.querySelectorAll(".eu-only").forEach((el) => { el.hidden = state.region !== "europe"; });
  document.querySelectorAll(".us-only").forEach((el) => { el.hidden = state.region !== "usa"; });
  document.querySelectorAll(".scope-switch").forEach((el) => { el.hidden = state.region !== "europe"; });
  document.querySelectorAll(".war-switch").forEach((el) => { el.hidden = state.region !== "europe"; });
  const overlay = $("overlay-toggle");
  if (overlay) overlay.hidden = state.region !== "europe";
  const row = scenarioRow();
  const heading = $("plan-heading");
  if (heading) heading.textContent = "The land model";
  const status = $("scenario-status");
  if (status) {
    status.textContent = row
      ? "Active scenario: " + row.scenario_label + ". Productive land " + num(row.total_productive_mha) + " million hectares."
      : "The verified files have no Favorable row for EU-27 + Ukraine.";
  }
  document.title = "Growing Better Food";
}

function renderAll() {
  syncControls();
  renderKpis();
  renderScenarios();
  renderMap();
  renderUkraineCap();
  renderDownloads();
  markCommentable();
}

async function load() {
  const entries = await Promise.all(FILES.map(async (name) => {
    const res = await fetch("/data/" + name);
    if (!res.ok) throw new Error("Could not load " + name);
    return [name, parseCsv(await res.text())];
  }));
  const raw = Object.fromEntries(entries);
  state.data = {
    euDiet: raw["v2-diet-and-land.csv"],
    euScenarios: raw["v2-scenarios-sensitivity.csv"],
    euSpecies: raw["v2-species-feed-omega3.csv"],
    euRegions: raw["v2-eurostat-regions.csv"],
    euCap: raw["v2-eu-costs-and-cap.csv"],
    ukraine: raw["v2-ukraine-accession.csv"],
    usaDiet: raw["usa-diet-and-land.csv"],
    usaScenarios: raw["usa-scenarios-sensitivity.csv"],
    usaSpecies: raw["usa-species-feed-omega3.csv"],
    usaRegions: raw["usa-regions.csv"],
    usaBill: raw["usa-farm-bill-costs.csv"],
  };
  renderDiet();
  renderSpecies();
  renderRegions();
  renderBudgets();
  renderDownloads();
  renderAll();
}

document.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;
  if (btn.dataset.region) {
    state.region = btn.dataset.region;
    state.selected = state.region === "usa" ? "corn-belt" : "ireland";
    if (state.region === "usa") state.scope = "eu27";
    $("region-panel").classList.remove("open");
    renderAll();
  }
  if (btn.dataset.scope) { state.scope = btn.dataset.scope; if (state.scope === "combined" && state.scenario === "Favorable") state.scenario = "Central"; renderAll(); }
  if (btn.dataset.scenario && !btn.disabled) { state.scenario = btn.dataset.scenario; renderAll(); }
  if (btn.dataset.view) { state.view = btn.dataset.view; syncControls(); renderMap(); }
  if (btn.dataset.war) { state.wartime = btn.dataset.war === "war"; syncControls(); renderMap(); }
  if (btn.dataset.sheetClose) $("region-panel").classList.remove("open");
});
document.addEventListener("change", (event) => {
  if (event.target && event.target.id === "overlay-check") {
    state.overlay = event.target.checked;
    renderMap();
  }
});

initFeedback();
initSources().catch((err) => {
  $("load-error").hidden = false;
  $("load-error").textContent = err.message;
});

load().catch((err) => {
  $("load-error").hidden = false;
  $("load-error").textContent = err.message;
});
