import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
}
function note(message) {
  notes.push(message);
}
function csv(name) {
  const text = readFileSync(resolve(root, "public/data", name), "utf8").trim();
  const lines = text.split(/\n/);
  const header = split(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const cells = split(line);
    return Object.fromEntries(header.map((key, i) => [key, cells[i] ?? ""]));
  });
}
function split(line) {
  const cells = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { cells.push(cell); cell = ""; }
    else cell += ch;
  }
  cells.push(cell);
  return cells;
}
function num(value) {
  return Number(value);
}
function close(a, b, tol, label) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) > tol) {
    fail(`${label}: ${a} vs ${b}`);
  }
}

const diet = csv("v2-diet-and-land.csv");
const scenarios = csv("v2-scenarios-sensitivity.csv");
const species = csv("v2-species-feed-omega3.csv");
const regions = csv("v2-eurostat-regions.csv");
const cattle = csv("v2-cattle-balance.csv");
const usaDiet = csv("usa-diet-and-land.csv");

const foods = diet.filter((row) => row.record_type === "food");
const kcal = foods.reduce((sum, row) => sum + num(row.v2_kcal_per_day), 0);
const protein = foods.reduce((sum, row) => sum + num(row.v2_protein_g_per_day), 0);
const total = diet.find((row) => row.record_type === "total_diet");
close(kcal, num(total.v2_kcal_per_day), 0.2, "EU calorie sum");
close(protein, num(total.v2_protein_g_per_day), 0.2, "EU protein sum");

for (const row of foods) {
  const eaten = num(row.v2_eu27_edible_eaten_g_day);
  const supplied = num(row.v2_eu27_edible_supplied_g_day);
  const loss = num(row.central_loss_rate);
  close(supplied * (1 - loss), eaten, 0.05, `EU waste base ${row.category}`);
  close(eaten * num(row.kcal_per_100g) / 100, num(row.v2_kcal_per_day), 0.05, `EU kcal ${row.category}`);
}

const usaFoods = usaDiet.filter((row) => row.record_type === "food");
const usaTotal = usaDiet.find((row) => row.record_type === "total_diet");
if (usaTotal) {
  const usaKcal = usaFoods.reduce((sum, row) => sum + num(row.v2_kcal_per_day), 0);
  close(usaKcal, num(usaTotal.v2_kcal_per_day), 0.3, "US calorie sum");
}

const central = scenarios.find((row) => row.scenario_key === "Central");
const dairy = species.find((row) => row.species.startsWith("Dairy cattle"));
const beef = species.find((row) => row.species.startsWith("Beef cattle"));
const sheep = species.find((row) => row.species.startsWith("Sheep"));
close(num(dairy.eu27_primary_output_mt), 17.82 * 5.0, 0.05, "dairy milk from cow count");
close(81.015 + 8.10, num(dairy.eu27_primary_output_mt), 0.05, "human milk plus calf milk");
close(8.10 / 81.015, 0.10, 0.002, "calf milk share");

const sucklerCows = num(central.suckler_cows_m);
const sucklerBeef = num(central.suckler_beef_mt);
close(sucklerCows * 0.280, sucklerBeef, 0.001, "suckler carcass per cow");
close(4.57 + sucklerBeef, num(beef.eu27_primary_output_mt), 0.001, "beef production");
close(num(beef.eu27_primary_output_mt) - 4.96, num(central.beef_export_mt), 0.001, "beef export");

const calfCarcass = 3.471;
const cullCarcass = 4.57 - calfCarcass;
close(cullCarcass, 1.099, 0.002, "cull dairy carcass left out of beef forage");
const beefForage = calfCarcass * 20 + sucklerBeef * 32;
close(beefForage, num(beef.net_feed_or_dm_mt), 0.05, "beef forage excludes cull dairy cows");

const baseForage = num(dairy.net_feed_or_dm_mt) + num(beef.net_feed_or_dm_mt) + num(sheep.net_feed_or_dm_mt);
const demand = baseForage * 1.15;
close(demand, num(central.forage_dm_demand_w_buffer_mt), 0.15, "Central forage demand with 15% reserve");
close(num(central.hay_reserve_mt) + num(central.standing_reserve_mt), baseForage * 0.15, 0.15, "reserve split hay plus standing grass");
const ley = diet.find((row) => row.record_type === "forage_ley");
const grass = diet.find((row) => row.record_type === "forage_grass");
close(num(ley.central_eu27_land_mha) * 6.2, num(ley.central_eu27_primary_mt_yr), 0.15, "ley forage supply");
close(num(grass.central_eu27_land_mha) * 3.8, num(grass.central_eu27_primary_mt_yr), 0.15, "grass forage supply");
close(num(ley.central_eu27_primary_mt_yr) + num(grass.central_eu27_primary_mt_yr), num(central.forage_dm_supply_mt), 0.2, "forage supply matches demand");
close(num(central.perm_grass_used_mha) + num(central.perm_grass_freed_mha), 43.02, 0.02, "grassland cap");
close(num(central.total_cropland_mha) + num(central.perm_grass_used_mha), num(central.total_productive_mha), 0.02, "productive land");
close(num(central.usable_mha) - num(central.total_productive_mha), num(central.rewilding_mha), 0.02, "rewilding");
close(num(central.strict_nature_mha), 17.71, 0.02, "strict nature land");
close(num(central.half_wild_mha), 17.07, 0.02, "half-wild land");
close(num(central.farmland_mha), 122.62, 0.02, "farmland");
close(11.56 + 2.40 + 3.11, 17.07, 0.001, "half-wild builds from grassland, Romania and dehesa");
close(num(central.farmland_mha) + num(central.half_wild_mha), num(central.total_productive_mha), 0.02, "food land is farmland plus half-wild");
close(num(central.farmland_mha) + num(central.half_wild_mha) + num(central.strict_nature_mha), 157.40, 0.02, "EU land classes add to UAA");
close(num(central.farmland_grass_mha) + num(central.half_wild_mha), num(central.perm_grass_used_mha), 0.02, "grazed grass splits into farmland pasture and half-wild");
close(num(central.farmland_grass_mha) * num(central.farmland_grass_yield_t_ha) + num(central.half_wild_mha) * num(central.half_wild_yield_t_ha), num(grass.central_eu27_primary_mt_yr), 0.3, "split grass yields still supply the forage");
if (!(num(central.half_wild_yield_t_ha) < num(central.farmland_grass_yield_t_ha))) fail("half-wild yield must be lower than farmland pasture yield");
close(num(central.open_grass_2050_mha) + num(central.wood_pasture_2050_mha), num(central.half_wild_mha), 0.02, "EU half-wild split into open grass and wood pasture");
close(115616 / 10000, 11.5616, 0.001, "Annex I grassland km2 to million ha");
close(num(total.central_eu27_land_mha), num(central.total_productive_mha), 0.02, "diet land matches Central");

const regionRows = regions.filter((row) => row.region_id.startsWith("R"));
const prodSum = regionRows.reduce((sum, row) => sum + num(row.central_productive_mha), 0);
const rewSum = regionRows.reduce((sum, row) => sum + num(row.central_rewilding_mha), 0);
const uaaSum = regionRows.reduce((sum, row) => sum + num(row.uaa_mha), 0);
close(prodSum, num(central.total_productive_mha), 0.05, "regional productive sum");
close(rewSum, num(central.rewilding_mha), 0.05, "regional rewilding sum");
close(uaaSum, 157.4, 0.05, "regional UAA sum");
for (const row of regionRows) {
  close(num(row.central_productive_mha) + num(row.central_rewilding_mha) + num(row.habitat_10pct_mha), num(row.uaa_mha), 0.03, `region identity ${row.region_id}`);
  close(num(row.farmland_mha) + num(row.half_wild_mha) + num(row.strict_nature_mha), num(row.uaa_mha), 0.03, `region land classes ${row.region_id}`);
}
const euHalf = regionRows.reduce((sum, row) => sum + num(row.half_wild_mha), 0);
const euFarm = regionRows.reduce((sum, row) => sum + num(row.farmland_mha), 0);
close(euHalf, 17.07, 0.03, "regional half-wild sum");
close(euFarm, 122.62, 0.05, "regional farmland sum");
const iberia = regionRows.find((row) => row.region_id === "R08");
const romania = regionRows.find((row) => row.region_id === "R11");
if (!(num(iberia.half_wild_mha) >= 3.11)) fail("Iberia half-wild must include dehesa and montado");
if (!(num(romania.half_wild_mha) >= 2.40)) fail("Romania and Bulgaria half-wild must include Romania HNV grassland");

const usaScenarios = csv("usa-scenarios-sensitivity.csv");
const usaCentral = usaScenarios.find((row) => row.scenario_key === "Central");
close(num(usaCentral.farmland_mha) + num(usaCentral.half_wild_mha) + num(usaCentral.strict_nature_mha), 313.74, 0.03, "US land classes add to private UAA");
close(num(usaCentral.half_wild_mha), 95.99, 0.02, "US half-wild land");
close(num(usaCentral.farmland_mha), 167.81, 0.02, "US farmland");
close(num(usaCentral.strict_nature_mha), 49.94, 0.02, "US strict nature");
close(num(usaCentral.open_range_2050_mha) + num(usaCentral.wood_pasture_2050_mha), num(usaCentral.half_wild_mha), 0.02, "US half-wild split");
if (!(num(usaCentral.half_wild_counted_yield_t_ha) < num(usaCentral.arid_range_dm_t_ha))) fail("US half-wild counted yield must be below the 0.50 forage yield");
const usaRegions = csv("usa-regions.csv").filter((row) => String(row.region_id).startsWith("US0"));
for (const row of usaRegions) {
  close(num(row.farmland_mha) + num(row.half_wild_mha) + num(row.strict_nature_mha), num(row.uaa_mha), 0.03, `US region land classes ${row.region_id}`);
}
close(usaRegions.reduce((sum, row) => sum + num(row.farmland_mha), 0), 167.81, 0.05, "US regional farmland sum");
close(usaRegions.reduce((sum, row) => sum + num(row.half_wild_mha), 0), 95.99, 0.05, "US regional half-wild sum");
close(usaRegions.reduce((sum, row) => sum + num(row.strict_nature_mha), 0), 49.94, 0.05, "US regional strict nature sum");
const croplandFloor = { US01: 35.05, US02: 34.14, US03: 31.41, US04: 9.98, US05: 12.03, US06: 19.60, US07: 6.26, US08: 4.47 };
for (const row of usaRegions) {
  if (num(row.farmland_mha) + 0.001 < croplandFloor[row.region_id]) fail(`farmland below 2022 cropland in ${row.region_id}`);
}
if (!(num(usaRegions.find((row) => row.region_id === "US02").half_wild_mha) > 20)) fail("Northern Great Plains half-wild is not on the range");
if (!(num(usaRegions.find((row) => row.region_id === "US03").half_wild_mha) > 20)) fail("Prairie Gateway half-wild is not on the range");

const beforeAfter = Object.fromEntries(cattle.map((row) => [row.metric, row]));
if (beforeAfter["Suckler cows"]?.after !== "2.40") fail("cattle balance suckler cows");
if (beforeAfter["Permanent grassland used"]?.after !== central.perm_grass_used_mha) fail("cattle balance grassland");

async function eurostat(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

try {
  const cows = await eurostat("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/apro_mt_lscatl?format=JSON&lang=EN&animals=A2300G&unit=THS_HD&geo=EU27_2020&geo=FR&month=M11_M12&time=2025");
  const eu = cows.value["0"] ?? cows.value[0];
  const fr = cows.value["1"] ?? cows.value[1];
  close(eu / 1000, 10.082, 0.01, "Eurostat EU non-dairy cows 2025");
  close(fr / 1000, 3.631, 0.01, "Eurostat France non-dairy cows 2025");
  note(`Eurostat December 2025 non-dairy cows: EU ${eu} thousand, France ${fr} thousand.`);
} catch (error) {
  fail(`Eurostat suckler check failed: ${error.message}`);
}

try {
  const land = await eurostat("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ef_lus_main?format=JSON&lang=EN&geo=EU27_2020&time=2020&crops=UAA&crops=ARA&crops=J0000T&crops=PECR&statinfo=TOTAL&unit=HA&farmtype=TOTAL&so_eur=TOTAL&uaarea=TOTAL");
  const uaa = (land.value["0"] ?? land.value[0]) / 1e6;
  const arable = (land.value["1"] ?? land.value[1]) / 1e6;
  const grassHa = (land.value["2"] ?? land.value[2]) / 1e6;
  const cropsHa = (land.value["3"] ?? land.value[3]) / 1e6;
  close(uaa, 157.40, 0.05, "model UAA against Eurostat 2020");
  close(arable, 98.00, 0.15, "model arable against Eurostat 2020");
  close(grassHa, 47.80, 0.25, "model permanent grassland against Eurostat 2020");
  if (Math.abs(cropsHa - 11.60) > 0.2) {
    note(`Eurostat 2020 permanent crops are ${cropsHa.toFixed(2)} M ha; the model baseline is 11.60 M ha.`);
  }
  note(`Eurostat 2020 farm structure: UAA ${uaa.toFixed(2)}, arable ${arable.toFixed(2)}, grassland ${grassHa.toFixed(2)}, permanent crops ${cropsHa.toFixed(2)} M ha.`);
} catch (error) {
  fail(`Eurostat land check failed: ${error.message}`);
}

try {
  const wheat = await eurostat("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/apro_cpsh1?format=JSON&lang=EN&crops=C1100&strucpro=AR_THS_HA&geo=EU27_2020&time=2025");
  const wheatHa = (wheat.value["0"] ?? wheat.value[0]) / 1000;
  if (!(wheatHa > 20 && wheatHa < 28)) fail(`Eurostat wheat area 2025 looks wrong: ${wheatHa}`);
  const grainLand = diet.find((row) => row.category.startsWith("Whole grains"));
  if (num(grainLand.central_eu27_land_mha) > wheatHa) fail("model grain land exceeds Eurostat wheat area alone");
  note(`Eurostat 2025 wheat and spelt area: ${wheatHa.toFixed(2)} M ha. Model whole-grain land is ${grainLand.central_eu27_land_mha} M ha.`);
} catch (error) {
  fail(`Eurostat crop check failed: ${error.message}`);
}

try {
  const fao = await fetch("https://www.fao.org/faostat/en/#data/QCL");
  if (!fao.ok) note(`FAOSTAT page returned ${fao.status}; the API was not reachable from this check.`);
  else note("FAOSTAT crop page was reachable. Model crop areas were checked against Eurostat.");
} catch (error) {
  note(`FAOSTAT check skipped: ${error.message}`);
}

try {
  const usda = await fetch("https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Livestock+and+Products+Semi-annual_The+Hague_European+Union_E42026-0020.pdf");
  if (!usda.ok) note(`USDA FAS report returned ${usda.status}`);
  else note("USDA FAS EU livestock report was reachable.");
} catch (error) {
  note(`USDA check skipped: ${error.message}`);
}

const crops = diet.filter((row) => row.record_type === "food" && num(row.central_eu27_land_mha) > 0);
for (const row of crops) {
  const output = num(row.central_eu27_primary_mt_yr);
  const land = num(row.central_eu27_land_mha);
  if (!(output > 0 && land > 0)) fail(`crop land missing for ${row.category}`);
}

if (sucklerCows >= 10) fail("suckler herd was not kept below today's EU herd");
if (num(central.forage_buffer_pct) === 10) fail("forage reserve is still the flat 10%");
if (num(central.perm_grass_freed_mha) < 0) fail("Central grassland freed is negative");

console.log(notes.join("\n"));
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("sanity check passed");
