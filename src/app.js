import europe from "./data/europe-map.json";
import usaMap from "./data/usa-map.json";
import { initSources, refreshSources } from "./sources.js";
import { initFeedback, markCommentable, refreshFeedback } from "./feedback.js";
import { EUROPE_ZONES, QUIET_LABELS } from "./zones.js";
import { initI18n, onLangChange, t, tx, scenarioLabel } from "./i18n/index.js";

const FILES = [
  "v2-diet-and-land.csv",
  "v2-scenarios-sensitivity.csv",
  "v2-species-feed-omega3.csv",
  "v2-eurostat-regions.csv",
  "v2-eu-costs-and-cap.csv",
  "v2-ukraine-accession.csv",
  "v2-cattle-balance.csv",
  "usa-diet-and-land.csv",
  "usa-scenarios-sensitivity.csv",
  "usa-species-feed-omega3.csv",
  "usa-regions.csv",
  "usa-farm-bill-costs.csv",
  "land-classes-reforestation.csv",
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
  scenario: "Central",
  view: "tomorrow",
  selected: "ireland",
  wartime: false,
  overlay: true,
  data: null,
};

const EU_MARKERS = [
  [1, 446, 574, "js.marker1"],
  [2, 300, 690, "js.marker2"],
  [3, 530, 790, "js.marker3"],
  [4, 340, 830, "js.marker4"],
  [5, 576, 699, "js.marker5"],
  [6, 140, 800, "js.marker6"],
  [7, 320, 920, "js.marker7"],
  [8, 900, 680, "js.marker8"],
  [9, 234, 489, "js.marker9"],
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
  const key = state.scenario === "Favorable" ? "Low_Land_Favorable" : state.scenario === "Adverse" ? "High_Land_Adverse" : "Central";
  return d.euScenarios.find((r) => r.scenario_key === key);
}

function renderKpis() {
  const row = scenarioRow();
  const host = $("kpis");
  if (!row) {
    host.innerHTML = `<div class="kpi"><b>${esc(t("js.noVerifiedRow"))}</b><span>${esc(t("js.scenarioMissing"))}</span></div>`;
    return;
  }
  if (state.region === "usa") {
    host.innerHTML = `
      <div class="kpi"><b>342.3M</b><span>${esc(t("js.peopleFedUsa"))}</span></div>
      <div class="kpi"><b>${num(row.farmland_mha)}M ha</b><span>${esc(t("js.farmlandKpi"))}</span></div>
      <div class="kpi"><b>${num(row.half_wild_mha)}M ha</b><span>${esc(t("js.halfWildKpi"))}</span></div>
      <div class="kpi"><b>${num(row.strict_nature_mha)}M ha</b><span>${esc(t("js.strictNatureOnlyKpi"))}</span></div>`;
    return;
  }
  host.innerHTML = `
    <div class="kpi"><b>449.20M</b><span>${esc(t("js.peopleFedEu"))}</span></div>
    <div class="kpi"><b>${num(row.farmland_mha)}M ha</b><span>${esc(t("js.farmlandKpi"))}</span></div>
    <div class="kpi"><b>${num(row.half_wild_mha)}M ha</b><span>${esc(t("js.halfWildKpi"))}</span></div>
    <div class="kpi"><b>${num(row.strict_nature_mha)}M ha</b><span>${esc(t("js.strictNatureOnlyKpi"))}</span></div>`;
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
    { label: t("js.food") }, { label: t("js.todayEdible"), num: true }, { label: t("js.tomorrowEaten"), num: true },
    { label: t("js.tomorrowSupplied"), num: true }, { label: t("js.supplyChange"), num: true },
    { label: t("js.tomorrowKcal"), num: true }, { label: t("js.tomorrowProtein"), num: true },
  ];
  const landHeaders = [
    { label: t("js.item") }, { label: t("js.primaryOutput"), num: true }, { label: t("js.basis") }, { label: t("js.landMha"), num: true }, { label: t("js.landType") },
  ];
  const landRows = (rows, landKey, outKey) => rows.filter((r) => r.record_type !== "total_diet").map((r) => [
    r.category, r[outKey], r.output_basis, r[landKey], r.land_type,
  ]);
  const euTotal = eu.find((r) => r.record_type === "total_diet");
  const usTotal = us.find((r) => r.record_type === "total_diet");
  const totalRow = (total) => [t("js.totalFoodPlate"), "", "", "", "", total.v2_kcal_per_day, total.v2_protein_g_per_day];
  $("eu-diet").innerHTML = table(headers, dietRows(eu, "today_eu27_edible_supply_g_day", "v2_eu27_edible_eaten_g_day", "v2_eu27_edible_supplied_g_day").concat([totalRow(euTotal)]))
    + `<p class="note">${esc(t("js.euDietNote", { kcal: euTotal.v2_kcal_per_day, protein: euTotal.v2_protein_g_per_day }))}</p>`
    + `<details><summary>${esc(t("js.farmOutputEu"))}</summary>${table(landHeaders, landRows(eu, "central_eu27_land_mha", "central_eu27_primary_mt_yr"))}</details>`;
  $("us-diet").innerHTML = table(headers, dietRows(us, "today_us_edible_supply_g_day", "v2_us_edible_eaten_g_day", "v2_us_edible_supplied_g_day").concat([totalRow(usTotal)]))
    + `<p class="note">${esc(t("js.usDietNote", { kcal: usTotal.v2_kcal_per_day, protein: usTotal.v2_protein_g_per_day }))}</p>`
    + `<details><summary>${esc(t("js.farmOutputUs"))}</summary>${table(landHeaders, landRows(us, "central_us_land_mha", "central_us_primary_mt_yr"))}</details>`;
  const bars = (rows, todayKey, eatenKey) => {
    const pick = ["Beef (100% grass-fed & dairy-beef)", "Pork (outdoor/extensive heritage)", "Poultry meat (slow-growing pastured)", "Legumes (dry weight: lentils, peas, chickpeas, beans)", "Legumes (dry weight: pinto/black beans, lentils, peas, chickpeas)", "Seasonal vegetables (trimmed edible)"];
    const chosen = rows.filter((r) => pick.includes(r.category));
    const max = Math.max(...chosen.flatMap((r) => [Number(r[todayKey]) || 0, Number(r[eatenKey]) || 0]), 1);
    return chosen.map((r) => `<div class="bar-row pairbar"><span>${esc(r.category)}</span><div><div class="bar-track"><div class="bar-fill alt" style="width:${(Number(r[todayKey]) / max) * 100}%"></div></div><div class="bar-track"><div class="bar-fill" style="width:${(Number(r[eatenKey]) / max) * 100}%"></div></div></div><span>${esc(t("js.todayG", { n: num(r[todayKey], 1) }))}<br>${esc(t("js.eatenG", { n: num(r[eatenKey], 1) }))}</span></div>`).join("");
  };
  $("eu-diet-bars").innerHTML = bars(eu, "today_eu27_edible_supply_g_day", "v2_eu27_edible_eaten_g_day");
  $("us-diet-bars").innerHTML = bars(us, "today_us_edible_supply_g_day", "v2_us_edible_eaten_g_day");
}

function renderScenarios() {
  const euHeaders = [
    { label: t("js.landUse") }, { label: t("js.eu27Favorable"), num: true }, { label: t("js.eu27Central"), num: true },
    { label: t("js.eu27Adverse"), num: true }, { label: t("js.euUaCentral"), num: true }, { label: t("js.euUaAdverse"), num: true },
  ];
  const keys = ["Low_Land_Favorable", "Central", "High_Land_Adverse", "EU_UA_Central", "EU_UA_High_Land_Adverse"];
  const by = Object.fromEntries(state.data.euScenarios.map((r) => [r.scenario_key, r]));
  const line = (label, field, digits = 2) => [label, ...keys.map((k) => by[k] ? num(by[k][field], digits) : "")];
  $("eu-scenario-table").innerHTML = table(euHeaders, [
    [t("js.populationM"), "449.20", "449.20", "449.20", "488.18", "488.18"],
    [t("js.foodLoss"), ...keys.map((k) => by[k] ? pct(by[k].loss_rate) : "")],
    line(t("js.permGrassYield"), "grass_dm_t_ha", 1),
    line(t("js.leyYield"), "ley_dm_t_ha", 1),
    [t("js.leyShare"), ...keys.map((k) => by[k] ? pct(by[k].ley_share) : "")],
    line(t("js.cerealYield"), "cereal_yield_t_ha", 1),
    line(t("js.arableFood"), "arable_food_mha"),
    line(t("js.arableFeedEu"), "mono_feed_mha"),
    line(t("js.aquaFeed"), "aqua_feed_mha"),
    line(t("js.fertilityLeys"), "fertility_leys_mha"),
    line(t("js.permCrops"), "perm_crops_mha"),
    line(t("js.totalCropland"), "total_cropland_mha"),
    line(t("js.croplandHeadroom"), "cropland_headroom_mha"),
    line(t("js.permGrassUsed"), "perm_grass_used_mha"),
    line(t("js.permGrassFreed"), "perm_grass_freed_mha"),
    line(t("js.sucklerCows"), "suckler_cows_m"),
    line(t("js.sucklerBeef"), "suckler_beef_mt", 3),
    line(t("js.forageBuffer"), "forage_buffer_pct", 0),
    line(t("js.totalProductive"), "total_productive_mha"),
    line(t("js.usableLand"), "usable_mha"),
    line(t("js.surplusDeficit"), "rewilding_mha"),
    line(t("js.habitatReserve"), "habitat_mha"),
    line(t("js.farmlandMha"), "farmland_mha"),
    line(t("js.halfWildMha"), "half_wild_mha"),
    line(t("js.totalNature"), "strict_nature_mha"),
    line(t("js.halfWildYield"), "half_wild_yield_t_ha"),
    line(t("js.farmlandGrassYield"), "farmland_grass_yield_t_ha"),
    line(t("js.dairyCows"), "dairy_cows_m"),
    line(t("js.forageDemand"), "forage_dm_demand_w_buffer_mt", 1),
  ]);
  const us = Object.fromEntries(state.data.usaScenarios.map((r) => [r.scenario_key, r]));
  const usLine = (label, field, digits = 2) => [label, num(us.Low_Land_Favorable[field], digits), num(us.Central[field], digits), num(us.High_Land_Adverse[field], digits)];
  $("us-scenario-table").innerHTML = table(
    [{ label: t("js.landUse") }, { label: t("js.usaFavorable"), num: true }, { label: t("js.usaCentral"), num: true }, { label: t("js.usaAdverse"), num: true }],
    [
      [t("js.foodLoss"), pct(us.Low_Land_Favorable.loss_rate), pct(us.Central.loss_rate), pct(us.High_Land_Adverse.loss_rate)],
      usLine(t("js.humidPastureYield"), "humid_grass_dm_t_ha", 1),
      usLine(t("js.aridRangeYield"), "arid_range_dm_t_ha", 2),
      usLine(t("js.cerealYield"), "cereal_yield_t_ha", 1),
      usLine(t("js.arableFood"), "arable_food_mha"),
      usLine(t("js.pigPoultryFeed"), "mono_feed_mha"),
      usLine(t("js.aquaFeed"), "aqua_feed_mha"),
      usLine(t("js.fertilityLeys"), "fertility_leys_mha"),
      usLine(t("js.permCrops"), "perm_crops_mha"),
      usLine(t("js.totalCropland"), "total_cropland_mha"),
      usLine(t("js.croplandHeadroom"), "cropland_headroom_mha"),
      usLine(t("js.humidPastureUsed"), "humid_grass_used_mha"),
      usLine(t("js.aridRangeUsed"), "arid_range_used_mha"),
      usLine(t("js.farmlandMha"), "farmland_mha"),
      usLine(t("js.halfWildMha"), "half_wild_mha"),
      usLine(t("js.totalNature"), "strict_nature_mha"),
      usLine(t("js.productiveLandMha"), "total_productive_mha"),
      usLine(t("js.privateSurplusMha"), "total_surplus_mha"),
      usLine(t("js.privateSurplusMac"), "total_surplus_mac"),
      usLine(t("js.regenExport"), "regen_export_mha"),
      usLine(t("js.dairyCows"), "dairy_cows_m"),
    ],
  );
  renderLandBars();
  const row = scenarioRow();
  const warn = $("scenario-warning");
  if (!row) {
    warn.hidden = false;
    warn.textContent = t("js.scenarioMissing");
  } else if (state.region === "europe" && (Number(row.cropland_headroom_mha) < 0 || Number(row.rewilding_mha) < 0)) {
    warn.hidden = false;
    warn.textContent = t("js.scenarioDoesNotFit", { headroom: signed(row.cropland_headroom_mha), balance: signed(row.rewilding_mha) });
  } else {
    warn.hidden = true;
    warn.textContent = "";
  }
}

function classBar(row) {
  if (!row || row.farmland_mha === "" || row.farmland_mha == null) return "";
  const parts = [
    [t("js.farmlandShort"), Number(row.farmland_mha), "#D68033"],
    [t("js.halfWildShort"), Number(row.half_wild_mha), "#6b8f3c"],
    [t("js.strictNatureShort"), Number(row.strict_nature_mha), "#085738"],
  ];
  const total = parts.reduce((sum, part) => sum + part[1], 0) || 1;
  return `<div class="stack" role="img" aria-label="${esc(t("js.centralLandSplit"))}">${parts.map((part) => `<span style="width:${(part[1] / total) * 100}%;background:${part[2]}" title="${esc(part[0])}"></span>`).join("")}</div>`
    + `<div class="legend">${parts.map((part) => `<span><i class="swatch" style="background:${part[2]}"></i>${esc(part[0])} ${num(part[1])}M ha</span>`).join("")}</div>`;
}

function renderLandClasses() {
  const host = $("land-class-regions");
  const tableHost = $("reforest-table");
  if (!host || !state.data) return;
  const rows = state.region === "usa"
    ? state.data.usaRegions.filter((r) => String(r.region_id).startsWith("US0") || r.region_id === "US_TOTAL")
    : state.data.euRegions.filter((r) => String(r.region_id).startsWith("R") || r.region_id === "EU27_TOTAL");
  host.innerHTML = rows.map((r) => `<div class="class-region"><strong>${esc(r.region_name)}</strong>${classBar(r)}</div>`).join("");
  if (!tableHost || !state.data.reforestation) return;
  const key = state.region === "usa" ? "USA" : "EU-27";
  const row = state.data.reforestation.find((r) => r.region === key);
  if (!row) { tableHost.innerHTML = ""; return; }
  tableHost.innerHTML = table(
    [{ label: t("js.metric") }, { label: t("js.value"), num: true }],
    [
      [t("js.halfWildMha"), row.half_wild_mha],
      [t("js.openBy2050"), row.open_by_2050_mha],
      [t("js.wood2030"), row.wood_pasture_by_2030_mha],
      [t("js.wood2040"), row.wood_pasture_by_2040_mha],
      [t("js.wood2050"), row.wood_pasture_by_2050_mha],
      [t("js.closedWood"), row.closed_woodland_mha],
    ],
  ) + `<p class="note">${esc(t(state.region === "usa" ? "plan.reforest-assumption-us" : "plan.reforest-assumption-eu"))}</p>`;
}

function renderLandBars() {
  const host = $("land-bars");
  const row = scenarioRow();
  if (!host) return;
  if (!row) { host.innerHTML = ""; return; }
  const parts = [
    [t("js.farmlandShort"), row.farmland_mha, "#D68033"],
    [t("js.halfWildShort"), row.half_wild_mha, "#6b8f3c"],
    [t("js.strictNatureShort"), row.strict_nature_mha, "#085738"],
  ];
  const total = parts.reduce((sum, part) => sum + Number(part[1] || 0), 0) || 1;
  host.innerHTML = `<div class="stack" role="img" aria-label="${esc(t("js.landSplit"))}">${parts.map((part) => `<span style="width:${(Number(part[1]) / total) * 100}%;background:${part[2]}" title="${esc(part[0])}"></span>`).join("")}</div>`
    + `<div class="legend">${parts.map((part) => `<span><i class="swatch" style="background:${part[2]}"></i>${esc(part[0])} ${num(part[1])}M ha</span>`).join("")}</div>`;
}

function renderSpecies() {
  const headers = [
    { label: t("js.species") }, { label: t("js.outputMt"), num: true }, { label: t("js.basis") }, { label: t("js.feedRatio") },
    { label: t("js.forageOffset") }, { label: t("js.netFeed"), num: true }, { label: t("js.land") }, { label: t("js.omegaRatio") }, { label: t("js.notes") },
  ];
  const rows = (list, outputKey) => list.map((r) => [r.species, r[outputKey], r.basis, r.central_fcr_or_dm_ratio, r.forage_offset_pct, r.net_feed_or_dm_mt, r.arable_feed_or_grass_mha, r.target_n6_n3_ratio, r.biosecurity_and_nutrition_notes]);
  $("eu-species").innerHTML = table(headers, rows(state.data.euSpecies, "eu27_primary_output_mt"));
  $("us-species").innerHTML = table(headers, rows(state.data.usaSpecies, "us_primary_output_mt"));
  const cattle = $("eu-cattle-balance");
  if (cattle && state.data.euCattle) {
    cattle.innerHTML = table(
      [{ label: t("js.metric") }, { label: t("js.before"), num: true }, { label: t("js.after"), num: true }, { label: t("js.unit") }, { label: t("js.notes") }],
      state.data.euCattle.map((r) => [r.metric, r.before, r.after, r.unit, r.notes]),
    );
  }
}

function renderRegions() {
  const eu = state.data.euRegions.filter((r) => r.region_id === "EU27_TOTAL" || String(r.region_id).startsWith("R") || String(r.region_id).startsWith("ANNEX"));
  $("eu-region-table").innerHTML = table(
    [{ label: t("js.id") }, { label: t("js.region") }, { label: t("js.uaaMha"), num: true }, { label: t("js.farmlandMha"), num: true }, { label: t("js.halfWildMha"), num: true }, { label: t("js.totalNature"), num: true }, { label: t("js.role") }],
    eu.map((r) => [r.region_id, r.region_name, r.uaa_mha, r.farmland_mha, r.half_wild_mha, r.strict_nature_mha, r.agronomic_role_and_constraints]),
  ) + `<p class="note">${esc(t("js.annexNote"))}</p>`;
  const us = state.data.usaRegions;
  $("us-region-table").innerHTML = table(
    [{ label: t("js.id") }, { label: t("js.region") }, { label: t("js.uaaMha"), num: true }, { label: t("js.farmlandMha"), num: true }, { label: t("js.halfWildMha"), num: true }, { label: t("js.totalNature"), num: true }, { label: t("js.tomorrow") }],
    us.map((r) => [r.region_id, r.region_name, r.uaa_mha, r.farmland_mha, r.half_wild_mha, r.strict_nature_mha, r.regenerative_shift]),
  );
  $("ua-table").innerHTML = table(
    [{ label: t("js.metric") }, { label: t("js.value"), num: true }, { label: t("js.unit") }, { label: t("js.notes") }],
    state.data.ukraine.map((r) => [r.metric, r.value, r.unit, r.notes]),
  );
}

function yearTable(rows, amountKey) {
  const parsed = rows.map((r) => {
    const m = r.line_item.match(/Year (\d+).*Legacy ([\d.]+) \+ Regen ([\d.]+) \+ Transition ([\d.]+) \+ Nature\/Water ([\d.]+) \+ Reserve ([\d.]+)/);
    return m ? [t("js.year") + " " + m[1], m[2], m[3], m[4], m[5], m[6], r[amountKey]] : [r.line_item, "", "", "", "", "", r[amountKey]];
  });
  return table(
    [{ label: t("js.year") }, { label: t("js.legacy"), num: true }, { label: t("js.regenContracts"), num: true }, { label: t("js.transition"), num: true }, { label: t("js.natureWater"), num: true }, { label: t("js.reserve"), num: true }, { label: t("js.total"), num: true }],
    parsed,
  );
}

function moneyTable(rows, amountKey, label) {
  return table(
    [{ label: t("js.line") }, { label: label, num: true }, { label: t("js.notes") }],
    rows.map((r) => [r.line_item, r[amountKey], r.notes]),
  );
}

function renderBudgets() {
  const eu = state.data.euCap;
  $("eu-cap-table").innerHTML = moneyTable(eu.filter((r) => r.record_type === "cap_destination" || r.record_type === "cap_total"), "eur_bn_per_yr", t("js.eurBnYear"));
  $("eu-cap-years").innerHTML = yearTable(eu.filter((r) => r.record_type === "cap_10yr_schedule"), "eur_bn_per_yr");
  $("eu-cost-table").innerHTML = moneyTable(eu.filter((r) => ["input_saving", "new_cost", "net_cost"].includes(r.record_type)), "eur_bn_per_yr", t("js.eurBnYear"));
  const us = state.data.usaBill;
  $("us-bill-table").innerHTML = table(
    [{ label: t("js.line") }, { label: t("js.case388"), num: true }, { label: t("js.floor267"), num: true }, { label: t("js.notes") }],
    us.filter((r) => r.record_type === "farm_bill_destination" || r.record_type === "farm_bill_total").map((r) => [r.line_item, r.usd_bn_per_yr_38_8b, r.usd_bn_per_yr_26_7b, r.notes]),
  );
  $("us-bill-years").innerHTML = yearTable(us.filter((r) => r.record_type === "farm_bill_10yr_schedule"), "usd_bn_per_yr_38_8b");
  $("us-cost-table").innerHTML = moneyTable(us.filter((r) => ["input_saving", "new_cost", "net_cost"].includes(r.record_type)), "usd_bn_per_yr_38_8b", t("js.usdBnYear"));
  const spend = [
    [t("js.spendBasic"), "19.34"],
    [t("js.spendRedistributive"), "4.02"],
    [t("js.spendEco"), "8.94"],
    [t("js.spendCoupled"), "4.61"],
    [t("js.spendYoung"), "0.93"],
    [t("js.spendFruit"), "1.78"],
    [t("js.spendAe"), "4.06"],
    [t("js.spendNatural"), "2.22"],
    [t("js.spendInvest"), "3.69"],
    [t("js.spendRural"), "3.24"],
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
  uk: "js.countryUk",
  switzerland: "js.countryCh",
  norway: "js.countryNo",
};

function zoneCopy(id, field, fallback) {
  return tx("zone." + id + "." + field, fallback);
}

function areaName(id, fallback) {
  return tx("area." + id + ".name", fallback);
}

function areaNote(id, fallback) {
  return tx("area." + id + ".note", fallback);
}

function usaCopy(id, field, fallback) {
  return tx("usa." + id + "." + field, fallback);
}

function euSystemText(id, field, fallback) {
  return tx("eu." + id + "." + field, fallback);
}

function selectedEuropeMeta() {
  const area = europeZone(state.selected);
  const zone = EUROPE_ZONES[state.selected];
  if (zone) {
    const named = area || (COUNTRY_ZONE_NAMES[state.selected] ? { name: t(COUNTRY_ZONE_NAMES[state.selected]) } : null);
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
  return `<button class="sheet-close" type="button" data-sheet-close>${esc(t("js.close"))}</button><h3>${esc(title)}</h3>
    <p class="note">${esc(t("js.ukraineMapNote"))}</p>
    <div class="pair"><div><strong>${esc(t("js.today"))}</strong><p>${esc(todayText)}</p></div><div><strong>${esc(t("js.tomorrow"))}</strong><p>${esc(tomorrowText)}</p></div></div>
    <p>${esc(t("js.ukraineFarmland", { pre: u["Ukraine pre-war UAA (FAOSTAT)"].value, war: u["Ukraine war-accessible UAA (2026)"].value, dom: u["Ukraine domestic productive land (Central)"].value, exp: u["Ukraine regenerative export land (50% cropland headroom)"].value }))}</p>
    <p>${esc(t("js.ukraineOlivesRice", { olive: u["Ukraine domestic olive groves"].value, rice: u["Ukraine domestic rice area"].value }))}</p>
    <p class="note">${esc(note || "")}</p>
    <p class="note">${esc(state.wartime ? t("js.ukraineWar") : t("js.ukrainePeace"))}</p>`;
}

function renderPanel() {
  const panel = $("region-panel");
  if (state.region === "usa") {
    const { area, regionId } = selectedUsaMeta();
    const row = regionRecord(regionId) || state.data.usaRegions.find((r) => r.region_id === "US01");
    const texasNote = area.id === "texas-gulf-plains"
      ? t("js.texasNote")
      : t("js.usaPanelMeta", { region: row.region_name, rain: row.rainfall_mm });
    panel.innerHTML = `<button class="sheet-close" type="button" data-sheet-close>${esc(t("js.close"))}</button><h3>${esc(usaCopy(area.id, "name", area.name))}</h3>
      <p class="note">${esc(texasNote)}</p>
      <div class="pair"><div><strong>${esc(t("js.today"))}</strong><p>${esc(usaCopy(area.id, "today", area.todayText))}</p></div><div><strong>${esc(t("js.tomorrow"))}</strong><p>${esc(usaCopy(area.id, "tomorrow", area.tomorrowText))}</p></div></div>
      <p>${esc(t("js.usaFarmland", { ha: row.uaa_mha, ac: row.uaa_mac, hab: row.habitat_10pct_mha, prod: row.central_productive_mha, sur: row.central_surplus_mha }))}</p>
      ${classBar(row)}
      <p class="note">${esc(row.current_crops)} ${esc(row.regenerative_shift)}</p>
      <p class="note">${esc(row.productivity_and_water_impact)}</p>
      <p class="note">${esc(t("js.blmNote"))}</p>`;
    return;
  }
  const { area, zone, regionId } = selectedEuropeMeta();
  if (regionId === "UA") {
    renderPanelUkraine(area, zone);
    return;
  }
  const row = regionRecord(regionId);
  const sys = EU_SYSTEM[regionId];
  if (!row || !sys) { panel.innerHTML = `<p>${esc(t("js.selectRegion"))}</p>`; return; }
  const annex = String(regionId).startsWith("ANNEX");
  const todayText = zone ? zoneCopy(state.selected, "today", zone.todayText) : euSystemText(regionId, "today", sys.todayText);
  const tomorrowText = zone ? zoneCopy(state.selected, "tomorrow", zone.tomorrowText) : euSystemText(regionId, "tomorrow", sys.tomorrowText);
  const title = area ? (area.id ? areaName(area.id, area.name) : area.name) : row.region_name;
  const pyrenees = state.selected === "pyrenees";
  panel.innerHTML = `<button class="sheet-close" type="button" data-sheet-close>${esc(t("js.close"))}</button><h3>${esc(title)}</h3>
    <p class="note">${esc(pyrenees ? t("js.pyreneesScope") : row.region_name)}. ${esc(t("js.centralScenario"))}${annex ? esc(t("js.annexPanel")) : esc(t("js.zonePanel"))}</p>
    <div class="pair"><div><strong>${esc(t("js.today"))}</strong><p>${esc(todayText)}</p></div><div><strong>${esc(t("js.tomorrow"))}</strong><p>${esc(tomorrowText)}</p></div></div>
    ${area && area.note ? `<p class="note">${esc(area.id ? areaNote(area.id, area.note) : area.note)}</p>` : ""}
    <p>${esc(pyrenees ? t("js.pyreneesLand") : t("js.euFarmland", { ha: row.uaa_mha, hab: row.habitat_10pct_mha, prod: row.central_productive_mha, re: row.central_rewilding_mha }))}</p>
    ${pyrenees || annex ? "" : classBar(row)}
    ${zone && !pyrenees ? `<p class="note">${esc(t("js.zoneTotalsNote", { region: row.region_name }))}</p>` : ""}
    ${annex ? "" : `<p class="note">${esc(t("js.grazedHabitatPanel"))}</p>`}
    ${pyrenees ? "" : `<p class="note">${esc(row.agronomic_role_and_constraints)}</p>`}
    <p class="note">${esc(annex ? t("js.noPrice") : t("js.euCostChange"))}</p>`;
}

function renderPanelUkraine(area, zone) {
  $("region-panel").innerHTML = ukrainePanel(
    area ? areaName(area.id, area.name) : t("js.ukraine"),
    zone ? zoneCopy("ukraine", "today", zone.todayText) : euSystemText("UA", "today", EU_SYSTEM.UA.todayText),
    zone ? zoneCopy("ukraine", "tomorrow", zone.tomorrowText) : euSystemText("UA", "tomorrow", EU_SYSTEM.UA.tomorrowText),
    area && area.note ? areaNote(area.id, area.note) : "",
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
  svg.setAttribute("aria-label", t("js.europeMapAria", { view: t(state.view === "today" ? "js.viewToday" : "js.viewTomorrow") }));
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
    label.textContent = areaName(area.id, area.name);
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
      const mark = svgEl("text");
      mark.setAttribute("x", String(x));
      mark.setAttribute("y", String(y + 4));
      mark.setAttribute("text-anchor", "middle");
      mark.setAttribute("font-size", "12");
      mark.setAttribute("font-family", "Libre Franklin, sans-serif");
      mark.setAttribute("fill", "#F7F6F0");
      mark.textContent = String(n);
      g.append(c, mark);
      const tip = svgEl("title");
      tip.textContent = t(title);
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
  svg.setAttribute("aria-label", t("js.usaMapAria", { view: t(state.view === "today" ? "js.viewToday" : "js.viewTomorrow") }));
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
      ? [["pasture", t("js.legendPastureRange")], ["arable", t("js.legendCornSoy")], ["livestock", t("js.legendFeedlots")], ["orchard", t("js.legendFruitNuts")], ["mixed", t("js.legendMixedFarms")]]
      : [["pasture", t("js.legendRotational")], ["arable", t("js.legendFoodGrains")], ["mixed", t("js.legendSilvoMixed")], ["orchard", t("js.legendOrchardWater")]])
    : (state.view === "today"
      ? [["pasture", t("js.legendPastureDairy")], ["arable", t("js.legendArable")], ["livestock", t("js.legendIntensive")], ["mixed", t("js.legendMixed")], ["orchard", t("js.legendOrchard")], ["cereals", t("js.legendSteppe")], ["restore", t("js.legendPeatToday")]]
      : [["pasture", t("js.legendPastureDairy")], ["arable", t("js.legendMixedArable")], ["mixed", t("js.legendMixedRegen")], ["orchard", t("js.legendOrchardSilvo")], ["restore", t("js.legendPeatTomorrow")]]);
  const palette = state.view === "today" ? TODAY_FILL : TOMORROW_FILL;
  $("map-legend").innerHTML = items.map(([k, label]) => `<span><i class="swatch" style="background:${palette[k]}"></i>${esc(label)}</span>`).join("")
    + (state.region === "usa"
      ? `<span><i class="swatch" style="background:${TODAY_FILL.outside}"></i>${esc(t("js.legendOutsideFarm"))}</span>`
      : `<span><i class="swatch" style="background:${TODAY_FILL.outside}"></i>${esc(t("js.legendOutsideEurope"))}</span>`);
}

function renderMap() {
  if (state.region === "usa") renderUsaMap();
  else renderEuropeMap();
  renderLegend();
  renderPanel();
  $("map-note").textContent = state.region === "usa"
    ? t("js.mapNoteUsa")
    : t("js.mapNoteEu") + (state.wartime ? t("js.mapNoteWar") : "");
}

function renderUkraineCap() {
  const host = $("ua-cap");
  if (!host || !state.data) return;
  const show = state.region === "europe";
  host.hidden = !show;
  if (!show) { host.innerHTML = ""; return; }
  const rows = state.data.ukraine.filter((r) => r.section === "cap_accession" || r.section === "pooled" || r.metric.includes("olive") || r.metric.includes("rice"));
  host.innerHTML = `<h3>${esc(t("js.ukraineCap"))}</h3>`
    + table(
      [{ label: t("js.metric") }, { label: t("js.value"), num: true }, { label: t("js.unit") }, { label: t("js.notes") }],
      rows.map((r) => [r.metric, r.value, r.unit, r.notes]),
    );
}

function renderDownloads() {
  const files = FILES.filter((name) => name.startsWith("land-classes") || (state.region === "usa" ? name.startsWith("usa-") : name.startsWith("v2-")));
  $("downloads").innerHTML = files.map((name) => `<a href="/data/${name}" download>${name}</a>`).join("");
}

function syncControls() {
  document.querySelectorAll(".region-switch [data-region]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.region === state.region)));
  document.querySelectorAll("[data-scenario]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.scenario === state.scenario));
  });
  document.querySelectorAll("[data-view]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.view === state.view)));
  document.querySelectorAll("[data-war]").forEach((btn) => btn.setAttribute("aria-pressed", String((btn.dataset.war === "war") === state.wartime)));
  document.querySelectorAll(".eu-only").forEach((el) => { el.hidden = state.region !== "europe"; });
  document.querySelectorAll(".us-only").forEach((el) => { el.hidden = state.region !== "usa"; });
  document.querySelectorAll(".war-switch").forEach((el) => { el.hidden = state.region !== "europe"; });
  const overlay = $("overlay-toggle");
  if (overlay) overlay.hidden = state.region !== "europe";
  const row = scenarioRow();
  const heading = $("plan-heading");
  if (heading) heading.textContent = t("js.landModel");
  const status = $("scenario-status");
  if (status) {
    status.textContent = row
      ? t("js.activeScenario", { scenario: scenarioLabel(row.scenario_label), land: num(row.total_productive_mha) })
      : t("js.scenarioMissing");
  }
  document.title = t("meta.title");
}

function renderAll() {
  syncControls();
  renderKpis();
  renderScenarios();
  renderLandClasses();
  renderMap();
  renderUkraineCap();
  renderDownloads();
  markCommentable();
}

function renderLocalized() {
  if (!state.data) return;
  const y = window.scrollY;
  renderDiet();
  renderSpecies();
  renderRegions();
  renderBudgets();
  renderAll();
  refreshSources();
  refreshFeedback();
  window.scrollTo(0, y);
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
    euCattle: raw["v2-cattle-balance.csv"],
    usaDiet: raw["usa-diet-and-land.csv"],
    usaScenarios: raw["usa-scenarios-sensitivity.csv"],
    usaSpecies: raw["usa-species-feed-omega3.csv"],
    usaRegions: raw["usa-regions.csv"],
    usaBill: raw["usa-farm-bill-costs.csv"],
    reforestation: raw["land-classes-reforestation.csv"],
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
    $("region-panel").classList.remove("open");
    renderAll();
  }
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

initI18n();
onLangChange(() => renderLocalized());
initFeedback();
initSources().catch((err) => {
  $("load-error").hidden = false;
  $("load-error").textContent = err.message;
});

load().catch((err) => {
  $("load-error").hidden = false;
  $("load-error").textContent = err.message;
});
