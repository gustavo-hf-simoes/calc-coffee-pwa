/**
 * Adversarial Stress & Verification Harness — Calc Coffee
 * Challenger 2: State Persistence & Sensory Engine Stress Verifier
 */

const assert = require("assert");
const path = require("path");

// Load modules under test
const projectRoot = path.resolve(__dirname, "../../..");
const DialInCoach = require(path.join(projectRoot, "js/dialin-coach.js"));
const CoachDiagnostic = require(path.join(projectRoot, "js/coach/diagnostic.js"));
const CoffeeHistory = require(path.join(projectRoot, "js/coach/history.js"));
const CoffeeAnalytics = require(path.join(projectRoot, "js/analytics.js"));
const CoffeeStore = require(path.join(projectRoot, "js/store.js"));

// Mock localStorage helper
function createMockLocalStorage() {
  let store = {};
  return {
    getItem: (key) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null),
    setItem: (key, val) => { store[key] = String(val); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; },
    _dump: () => ({ ...store })
  };
}

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  tests: []
};

function runTest(name, fn) {
  results.total++;
  try {
    fn();
    results.passed++;
    results.tests.push({ name, status: "PASS" });
    console.log(`[PASS] ${name}`);
  } catch (err) {
    results.failed++;
    results.tests.push({ name, status: "FAIL", error: err.message, stack: err.stack });
    console.error(`[FAIL] ${name}\n  Error: ${err.message}`);
  }
}

console.log("===============================================================================");
console.log("CALC COFFEE — ADVERSARIAL STRESS TEST & BOUNDARY VERIFICATION");
console.log("===============================================================================\n");

// ============================================================================
// 1. SENSORY COPILOTO IA BOUNDARIES & DIAGNOSTICS
// ============================================================================
console.log("--- 1. Sensory Copiloto IA Boundaries ---");

runTest("DialInCoach.diagnose handles all 4 feedback keys with complete schema", () => {
  const brewBase = {
    coffee: 20,
    water: 300,
    actualTime: 180,
    targetTime: 180,
    method: "V60",
    grind: "Média"
  };

  const keys = ["bitter", "sour", "weak", "balanced"];
  const expectedSeverities = {
    bitter: "warning",
    sour: "warning",
    weak: "info",
    balanced: "success"
  };

  for (const key of keys) {
    const diag = DialInCoach.diagnose(brewBase, key);
    assert.strictEqual(diag.key, key, `key mismatch for ${key}`);
    assert.strictEqual(typeof diag.title, "string", `title missing for ${key}`);
    assert.ok(diag.title.length > 5, `title too short for ${key}`);
    assert.strictEqual(diag.severity, expectedSeverities[key], `severity mismatch for ${key}`);
    assert.strictEqual(typeof diag.ey, "number", `ey not a number for ${key}`);
    assert.strictEqual(typeof diag.eyStatus, "string", `eyStatus missing for ${key}`);
    assert.strictEqual(typeof diag.cause, "string", `cause missing for ${key}`);
    assert.ok(Array.isArray(diag.adjustments), `adjustments not array for ${key}`);
    assert.ok(diag.adjustments.length >= 3, `adjustments < 3 for ${key}`);
    assert.strictEqual(typeof diag.tip, "string", `tip missing for ${key}`);
    assert.strictEqual(diag.method, "V60", `method mismatch for ${key}`);
    assert.strictEqual(diag.coffee, 20, `coffee dose mismatch for ${key}`);
    assert.strictEqual(diag.water, 300, `water volume mismatch for ${key}`);
    assert.strictEqual(diag.actualTime, 180, `actualTime mismatch for ${key}`);
    assert.strictEqual(diag.targetTime, 180, `targetTime mismatch for ${key}`);
    assert.ok(diag.createdAt && !isNaN(Date.parse(diag.createdAt)), `createdAt invalid date for ${key}`);
  }
});

runTest("EY estimation: extreme boundary conditions (30s vs 400s) and bounds clamping", () => {
  const targetTime = 180;
  const coffee = 20;
  const water = 300;

  // Extremely short extraction (30s on a 180s target)
  const shortEY = DialInCoach.estimateEY(coffee, water, 30, targetTime);
  assert.strictEqual(typeof shortEY, "number");
  assert.ok(shortEY >= 10.0 && shortEY <= 26.0, `Short EY ${shortEY} out of [10.0, 26.0]`);
  // Expect under-extraction EY lower than base 19.5%
  assert.ok(shortEY < 19.5, `Short extraction should yield EY < 19.5%, got ${shortEY}`);
  assert.strictEqual(shortEY, 16.2); // (1 - 30/180) = 0.8333; 19.5 - 0.8333 * 4.0 = 16.166 -> 16.2

  // Extremely long extraction (400s on a 180s target)
  const longEY = DialInCoach.estimateEY(coffee, water, 400, targetTime);
  assert.strictEqual(typeof longEY, "number");
  assert.ok(longEY >= 10.0 && longEY <= 26.0, `Long EY ${longEY} out of [10.0, 26.0]`);
  // Expect over-extraction EY higher than base 19.5%
  assert.ok(longEY > 19.5, `Long extraction should yield EY > 19.5%, got ${longEY}`);
  assert.strictEqual(longEY, 25.0); // (400/180 - 1) = 1.2222; 19.5 + 1.2222 * 4.5 = 25.0

  // Ultra-extreme edge cases
  const zeroTimeEY = DialInCoach.estimateEY(coffee, water, 0, targetTime);
  assert.ok(zeroTimeEY >= 10.0 && zeroTimeEY <= 26.0, `Zero time EY ${zeroTimeEY} out of bounds`);
  assert.strictEqual(zeroTimeEY, 15.5);

  const massiveOvertimeEY = DialInCoach.estimateEY(coffee, water, 2000, targetTime);
  assert.strictEqual(massiveOvertimeEY, 26.0, "Massive overtime should clamp at exactly 26.0%");

  // Zero / minimum target time protection (Math.max(60, targetTime))
  const zeroTargetEY = DialInCoach.estimateEY(coffee, water, 60, 0);
  assert.strictEqual(zeroTargetEY, 19.5, "Target <= 60 should clamp divisor to 60s without NaN");
});

runTest("DialInCoach facade exports all required methods", () => {
  assert.strictEqual(typeof DialInCoach.estimateEY, "function");
  assert.strictEqual(typeof DialInCoach.estimateExtractionYield, "function");
  assert.strictEqual(typeof DialInCoach.diagnose, "function");
  assert.strictEqual(typeof DialInCoach.streamText, "function");
  assert.strictEqual(typeof DialInCoach.stopStreaming, "function");
  assert.strictEqual(typeof DialInCoach.saveToHistory, "function");
  assert.strictEqual(typeof DialInCoach.getHistory, "function");
  assert.strictEqual(typeof DialInCoach.clearHistory, "function");
});

// ============================================================================
// 2. EXTRACTION HISTORY STORAGE STRESS
// ============================================================================
console.log("\n--- 2. Extraction History Storage Stress ---");

runTest("CoffeeHistory: 50 rapid insertions enforce strict FIFO capping at 20 entries", () => {
  global.localStorage = createMockLocalStorage();
  CoffeeHistory.clearHistory();

  // Push 50 rapid extractions
  for (let i = 1; i <= 50; i++) {
    CoffeeHistory.saveToHistory({
      id: `brew_item_${i}`,
      method: i % 2 === 0 ? "V60" : "Koar",
      ratio: "1:15",
      time: 120 + i,
      feedbackKey: i % 4 === 0 ? "balanced" : "bitter",
      ey: 18.0 + (i * 0.1)
    });
  }

  const history = CoffeeHistory.getHistory();
  assert.strictEqual(history.length, 20, `History length must be exactly 20, got ${history.length}`);

  // Oldest entries (1 to 30) must be discarded
  // Newest entry pushed was i = 50, which should be at index 0
  assert.strictEqual(history[0].id, "brew_item_50");
  assert.strictEqual(history[0].time, 170); // 120 + 50

  // 20th entry (index 19) must be i = 31
  assert.strictEqual(history[19].id, "brew_item_31");
  assert.strictEqual(history[19].time, 151); // 120 + 31

  // Verify raw localStorage payload matches
  const raw = JSON.parse(global.localStorage.getItem("calc_coffee_history_v1"));
  assert.strictEqual(raw.length, 20);
  assert.strictEqual(raw[0].id, "brew_item_50");
  assert.strictEqual(raw[19].id, "brew_item_31");
});

runTest("CoffeeHistory: Schema integrity across all stored entries", () => {
  const history = CoffeeHistory.getHistory();
  assert.strictEqual(history.length, 20);

  history.forEach((entry, idx) => {
    assert.strictEqual(typeof entry.id, "string", `Entry ${idx} id not string`);
    assert.ok(entry.id.length > 0, `Entry ${idx} id empty`);
    assert.strictEqual(typeof entry.timestamp, "number", `Entry ${idx} timestamp not number`);
    assert.ok(entry.timestamp > 0, `Entry ${idx} timestamp invalid`);
    assert.strictEqual(typeof entry.method, "string", `Entry ${idx} method not string`);
    assert.strictEqual(typeof entry.ratio, "string", `Entry ${idx} ratio not string`);
    assert.strictEqual(typeof entry.time, "number", `Entry ${idx} time not number`);
    assert.strictEqual(typeof entry.feedbackKey, "string", `Entry ${idx} feedbackKey not string`);
    assert.strictEqual(typeof entry.ey, "number", `Entry ${idx} ey not number`);
  });
});

runTest("CoffeeHistory: clearHistory() completely resets storage without side-effects", () => {
  assert.ok(CoffeeHistory.getHistory().length > 0, "Pre-condition: history should not be empty");
  
  const cleared = CoffeeHistory.clearHistory();
  assert.strictEqual(cleared, true, "clearHistory should return true");

  assert.strictEqual(CoffeeHistory.getHistory().length, 0, "History should be empty after clearHistory");
  assert.strictEqual(global.localStorage.getItem("calc_coffee_history_v1"), null, "localStorage item must be null");

  // Calling clearHistory when already empty should be idempotent and return true
  const clearedAgain = CoffeeHistory.clearHistory();
  assert.strictEqual(clearedAgain, true);
  assert.strictEqual(CoffeeHistory.getHistory().length, 0);
});

runTest("CoffeeHistory: Headless environment (localStorage = undefined) resilience", () => {
  const savedStorage = global.localStorage;
  try {
    delete global.localStorage;

    // getHistory returns empty array without throwing
    const list = CoffeeHistory.getHistory();
    assert.deepStrictEqual(list, []);

    // saveToHistory creates and returns valid record without throwing
    const saved = CoffeeHistory.saveToHistory({
      method: "Melitta",
      ratio: "1:16",
      actualTime: 185
    });
    assert.ok(saved !== null && typeof saved === "object");
    assert.strictEqual(saved.method, "Melitta");
    assert.strictEqual(saved.ratio, "1:16");
    assert.strictEqual(saved.time, 185);
    assert.strictEqual(saved.feedbackKey, "balanced");
    assert.strictEqual(saved.ey, 20.0);

    // clearHistory returns true without throwing
    const cleared = CoffeeHistory.clearHistory();
    assert.strictEqual(cleared, true);
  } finally {
    global.localStorage = savedStorage;
  }
});

runTest("CoffeeHistory: Corrupted JSON and non-array storage resilience", () => {
  global.localStorage = createMockLocalStorage();

  // Corrupted JSON string
  global.localStorage.setItem("calc_coffee_history_v1", "{bad json: invalid");
  const corruptedList = CoffeeHistory.getHistory();
  assert.deepStrictEqual(corruptedList, [], "Must return [] on corrupted JSON");

  // Non-array JSON
  global.localStorage.setItem("calc_coffee_history_v1", JSON.stringify({ error: "not an array" }));
  const nonArrayList = CoffeeHistory.getHistory();
  assert.deepStrictEqual(nonArrayList, [], "Must return [] on non-array JSON");

  // Saving should self-heal the storage
  CoffeeHistory.saveToHistory({ method: "Koar", time: 150 });
  const healedList = CoffeeHistory.getHistory();
  assert.strictEqual(healedList.length, 1);
  assert.strictEqual(healedList[0].method, "Koar");
});

// ============================================================================
// 3. TELEMETRY BUFFER STRESS
// ============================================================================
console.log("\n--- 3. Telemetry Buffer Stress ---");

runTest("CoffeeAnalytics: 150 rapid events enforce buffer capping at 100 events", () => {
  global.localStorage = createMockLocalStorage();
  const origLog = console.log;
  console.log = () => {}; // silence telemetry logs for stress test

  try {
    for (let i = 0; i < 150; i++) {
      CoffeeAnalytics.trackBrewStart({ count: i, method: `Method_${i}` });
    }
  } finally {
    console.log = origLog;
  }

  const events = CoffeeAnalytics.getEvents();
  assert.strictEqual(events.length, 100, `Buffer must cap at exactly 100 events, got ${events.length}`);

  // Oldest events (0 to 49) must be dropped
  // First event in buffer must have count = 50
  assert.strictEqual(events[0].properties.count, 50);
  assert.strictEqual(events[0].properties.method, "Method_50");

  // Last event in buffer must have count = 149
  assert.strictEqual(events[99].properties.count, 149);
  assert.strictEqual(events[99].properties.method, "Method_149");
});

runTest("CoffeeAnalytics: Validates all 4 event types with schema integrity", () => {
  global.localStorage = createMockLocalStorage();
  const origLog = console.log;
  console.log = () => {};

  try {
    CoffeeAnalytics.trackBrewStart({ method: "MELITTA", water: 300, coffee: 20 });
    CoffeeAnalytics.trackBrewFinish({ method: "MELITTA", actualTime: 182, overtime: false });
    CoffeeAnalytics.trackFeedback("sour", "MELITTA");
    CoffeeAnalytics.trackAffiliateClick("moedor-timemore", "Amazon Brasil");
  } finally {
    console.log = origLog;
  }

  const events = CoffeeAnalytics.getEvents();
  assert.strictEqual(events.length, 4);

  // 1. brew_started
  assert.strictEqual(events[0].event, "brew_started");
  assert.strictEqual(events[0].properties.method, "MELITTA");
  assert.strictEqual(events[0].properties.water, 300);

  // 2. brew_completed
  assert.strictEqual(events[1].event, "brew_completed");
  assert.strictEqual(events[1].properties.actualTime, 182);

  // 3. sensory_feedback
  assert.strictEqual(events[2].event, "sensory_feedback");
  assert.strictEqual(events[2].properties.feedbackKey, "sour");
  assert.strictEqual(events[2].properties.method, "MELITTA");

  // 4. affiliate_clicked
  assert.strictEqual(events[3].event, "affiliate_clicked");
  assert.strictEqual(events[3].properties.productId, "moedor-timemore");
  assert.strictEqual(events[3].properties.partner, "Amazon Brasil");

  // Check common schema across all events
  for (const ev of events) {
    assert.strictEqual(typeof ev.event, "string");
    assert.strictEqual(typeof ev.timestamp, "number");
    assert.ok(ev.timestamp > 0);
    assert.strictEqual(typeof ev.isoDate, "string");
    assert.ok(!isNaN(Date.parse(ev.isoDate)));
    assert.strictEqual(typeof ev.properties, "object");
  }
});

runTest("CoffeeAnalytics: Headless environment (localStorage = undefined) resilience", () => {
  const savedStorage = global.localStorage;
  const origLog = console.log;
  console.log = () => {};

  try {
    delete global.localStorage;
    const events = CoffeeAnalytics.getEvents();
    assert.deepStrictEqual(events, []);

    // Logging without storage should not crash
    CoffeeAnalytics.trackBrewStart({ method: "V60" });
    CoffeeAnalytics.trackBrewFinish({ actualTime: 150 });
    CoffeeAnalytics.trackFeedback("balanced", "V60");
    CoffeeAnalytics.trackAffiliateClick("p1", "partner");
  } finally {
    console.log = origLog;
    global.localStorage = savedStorage;
  }
});

// ============================================================================
// 4. CURADORIA PRODUCT CATALOG INTEGRITY
// ============================================================================
console.log("\n--- 4. Curadoria Product Catalog ---");

runTest("CoffeeStore: Catalog size, categorization, and query filters", () => {
  const all = CoffeeStore.getProducts("all");
  const defaultList = CoffeeStore.getProducts();
  const beans = CoffeeStore.getProducts("beans");
  const gear = CoffeeStore.getProducts("gear");

  assert.strictEqual(all.length, 8, "Catalog must contain 8 products");
  assert.deepStrictEqual(all, defaultList);
  assert.strictEqual(beans.length, 3, "Catalog must have 3 beans");
  assert.strictEqual(gear.length, 5, "Catalog must have 5 gear items");
  assert.strictEqual(beans.length + gear.length, all.length, "beans + gear must equal all");
});

runTest("CoffeeStore: Field integrity for ID, name/title, roaster, price, notes, coupon, and URLs", () => {
  const products = CoffeeStore.getProducts("all");

  products.forEach((p, index) => {
    // 1. ID
    assert.strictEqual(typeof p.id, "string", `Product [${index}] id not string`);
    assert.ok(p.id.trim().length > 0, `Product [${index}] id is empty`);

    // 2. Name / Title (Notice: store schema defines title, check that it's present and non-empty)
    const displayName = p.title || p.name;
    assert.strictEqual(typeof displayName, "string", `Product [${index}] (${p.id}) title/name not string`);
    assert.ok(displayName.trim().length > 0, `Product [${index}] (${p.id}) title/name is empty`);

    // 3. Roaster
    assert.strictEqual(typeof p.roaster, "string", `Product [${index}] (${p.id}) roaster not string`);
    assert.ok(p.roaster.trim().length > 0, `Product [${index}] (${p.id}) roaster is empty`);

    // 4. Price
    assert.strictEqual(typeof p.price, "string", `Product [${index}] (${p.id}) price not string`);
    assert.ok(p.price.trim().length > 0, `Product [${index}] (${p.id}) price is empty`);
    assert.ok(p.price.includes("R$"), `Product [${index}] (${p.id}) price missing currency symbol 'R$'`);

    // 5. Notes
    assert.strictEqual(typeof p.notes, "string", `Product [${index}] (${p.id}) notes not string`);
    assert.ok(p.notes.trim().length > 0, `Product [${index}] (${p.id}) notes is empty`);

    // 6. Coupon
    assert.strictEqual(typeof p.coupon, "string", `Product [${index}] (${p.id}) coupon not string`);
    assert.ok(p.coupon.trim().length > 0, `Product [${index}] (${p.id}) coupon is empty`);

    // 7. Valid URLs (link or buyUrl)
    const url = p.link || p.buyUrl;
    assert.strictEqual(typeof url, "string", `Product [${index}] (${p.id}) url not string`);
    assert.ok(url.startsWith("http://") || url.startsWith("https://"), `Product [${index}] (${p.id}) URL not http/https: ${url}`);
  });
});

console.log("\n===============================================================================");
console.log(`SUMMARY: ${results.passed} passed, ${results.failed} failed out of ${results.total} tests.`);
console.log("===============================================================================\n");

process.exit(results.failed === 0 ? 0 : 1);
