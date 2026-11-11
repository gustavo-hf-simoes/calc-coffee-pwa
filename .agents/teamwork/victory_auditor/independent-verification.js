/**
 * Calc Coffee - Independent Victory Audit Verification Script
 * Executed independently by Victory Auditor (zero shared context).
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n=======================================================");
  console.log("INDEPENDENT VICTORY AUDITOR VERIFICATION SUITE");
  console.log("=======================================================\n");

  let passed = 0;
  let failed = 0;

  async function runCheck(name, fn) {
    try {
      const res = fn();
      if (res && typeof res.then === "function") {
        await res;
      }
      console.log(`  ✓ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ FAIL: ${name}`);
      console.error(`    Details: ${err.message}`);
      failed++;
    }
  }

  // -----------------------------------------------------------
  // 1. EDUARDO'S 8 BENCH REQUIREMENTS VERIFICATION
  // -----------------------------------------------------------
  console.log("--- 1. Eduardo's 8 Bench Requirements ---");

  const CoffeeEngine = require("../../../js/engine.js");
  const CoffeeMethods = require("../../../js/engine/methods.js");
  const CoffeeRatios = require("../../../js/engine/ratios.js");
  const CoffeeChampions = require("../../../js/engine/champions.js");
  const TimerCore = require("../../../js/timer/core.js");
  const DialInCoach = require("../../../js/dialin-coach.js");
  const CoffeeStore = require("../../../js/store.js");
  const CoffeeHistory = require("../../../js/coach/history.js");
  const CoffeeAnalytics = require("../../../js/analytics.js");

  const indexHtml = fs.readFileSync(path.join(__dirname, "../../../index.html"), "utf8");

  // Req 1: Percolation methods ordered
  await runCheck("Req 1: Percolation methods ordered Melitta, V60, Koar, Kalita, Chemex (immersion inactive)", () => {
    const activeMethods = CoffeeEngine.getActiveMethods().map(m => m.id);
    assert.deepStrictEqual(activeMethods, ["MELITTA", "V60", "KOAR", "KALITA", "CHEMEX"]);
    assert.strictEqual(CoffeeMethods.METHODS.AEROPRESS.active, false);
    assert.strictEqual(CoffeeMethods.METHODS.FRENCH_PRESS.active, false);

    // Check DOM order in index.html
    const melittaIdx = indexHtml.indexOf('data-method="MELITTA"');
    const v60Idx = indexHtml.indexOf('data-method="V60"');
    const koarIdx = indexHtml.indexOf('data-method="KOAR"');
    const kalitaIdx = indexHtml.indexOf('data-method="KALITA"');
    const chemexIdx = indexHtml.indexOf('data-method="CHEMEX"');

    assert.ok(melittaIdx > 0 && v60Idx > melittaIdx && koarIdx > v60Idx && kalitaIdx > koarIdx && chemexIdx > kalitaIdx);
  });

  // Req 2: Ratio selector spans 1:10 to 1:20
  await runCheck("Req 2: Ratio selector spans 1:10 to 1:20 (11 steps in Engine and DOM)", () => {
    const ratios = CoffeeEngine.CONFIG.ratios;
    const expected = ["1:10", "1:11", "1:12", "1:13", "1:14", "1:15", "1:16", "1:17", "1:18", "1:19", "1:20"];
    assert.deepStrictEqual(Object.keys(ratios), expected);
    expected.forEach((r, idx) => {
      assert.strictEqual(ratios[r], 10 + idx);
      assert.ok(indexHtml.includes(`<option value="${r}"`));
    });
  });

  // Req 3: Extraction profiles ordered Gourmet, Clássico, Frutado, Floral, Exótico
  await runCheck("Req 3: Profiles ordered Gourmet, Clássico, Frutado, Floral, Exótico", () => {
    const profiles = Object.keys(CoffeeEngine.CONFIG.profiles);
    assert.deepStrictEqual(profiles, ["gourmet", "classico", "frutado", "floral", "exotico"]);

    const gIdx = indexHtml.indexOf('value="gourmet"');
    const cIdx = indexHtml.indexOf('value="classico"');
    const frIdx = indexHtml.indexOf('value="frutado"');
    const flIdx = indexHtml.indexOf('value="floral"');
    const eIdx = indexHtml.indexOf('value="exotico"');

    assert.ok(gIdx > 0 && cIdx > gIdx && frIdx > cIdx && flIdx > frIdx && eIdx > flIdx);
  });

  // Req 4: Roast presets linked correctly to profiles
  await runCheck("Req 4: Bidirectional Roast <-> Profile synchronization", () => {
    assert.strictEqual(CoffeeRatios.getRoastForProfile("exotico"), "light");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("gourmet"), "dark");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("classico"), "medium");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("frutado"), "medium");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("floral"), "medium");

    assert.strictEqual(CoffeeRatios.getProfileForRoast("light"), "exotico");
    assert.strictEqual(CoffeeRatios.getProfileForRoast("dark"), "gourmet");
    assert.strictEqual(CoffeeRatios.getProfileForRoast("medium"), "classico");
  });

  // Req 5: Bottom navigation active tab uses highlighted pill/cápsula background styling
  await runCheck("Req 5: Bottom navigation active pill styling in CSS and 4 tabs in DOM", () => {
    const navCss = fs.readFileSync(path.join(__dirname, "../../../css/nav.css"), "utf8");
    assert.ok(navCss.includes(".nav-item.active"));
    assert.ok(navCss.includes("background: var(--coffee-terracotta-soft)"));
    assert.ok(indexHtml.includes('data-tab="brew"'));
    assert.ok(indexHtml.includes('data-tab="timer"'));
    assert.ok(indexHtml.includes('data-tab="coach"'));
    assert.ok(indexHtml.includes('data-tab="store"'));
  });

  // Req 6: Bench timer enters Overtime mode with manual finish button
  await runCheck("Req 6: Timer enters Overtime mode with blinking alert and delivers overtime: true", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
    let delivered = null;
    let renderState = null;

    TimerCore.onRender((s) => { renderState = s; });
    TimerCore.loadRecipe(recipe, (res) => { delivered = res; });

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      assert.strictEqual(renderState.isOvertime, false);

      // Fast-forward past 180s target
      mockTime += 195000;
      
      // Wait for timer tick to process overtime transition
      await new Promise(r => setTimeout(r, 250));

      assert.strictEqual(renderState.isOvertime, true);

      // Now manual finish during overtime
      TimerCore.finishManual();

      assert.ok(delivered !== null);
      assert.strictEqual(delivered.targetTime, 180);
      assert.strictEqual(delivered.overtime, true);
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }

    // Check DOM has finish button and overtime badge
    assert.ok(indexHtml.includes('id="btn-timer-finish"'));
    assert.ok(indexHtml.includes('id="timer-overtime-badge"'));
  });

  // Req 7: Copiloto IA features tactile sensory buttons with typewriter streaming
  await runCheck("Req 7: Tactile sensory buttons and typewriter streaming in DOM and JS", () => {
    assert.ok(indexHtml.includes('data-feedback="bitter"'));
    assert.ok(indexHtml.includes('data-feedback="sour"'));
    assert.ok(indexHtml.includes('data-feedback="weak"'));
    assert.ok(indexHtml.includes('data-feedback="balanced"'));
    assert.ok(indexHtml.includes('id="coach-ai-streaming-box"'));
    assert.ok(indexHtml.includes('id="coach-ai-response-content"'));

    const streamer = require("../../../js/coach/streamer.js");
    assert.strictEqual(typeof streamer.streamText, "function");
  });

  // Req 8: Champion recipes with dedicated timelines and total water (ml) in summary
  await runCheck("Req 8: Champion recipes (Tetsu 4:6, Boram Um, Léo Moço) active with timelines and water metric", () => {
    const tetsu = CoffeeEngine.calculateRecipe({ championId: "tetsu-4-6" });
    const boram = CoffeeEngine.calculateRecipe({ championId: "boram-um" });
    const leo = CoffeeEngine.calculateRecipe({ championId: "leo-moco" });

    assert.strictEqual(tetsu.timeline.length, 5);
    assert.strictEqual(boram.timeline.length, 4);
    assert.strictEqual(leo.timeline.length, 3);

    assert.strictEqual(tetsu.water, 300);
    assert.strictEqual(boram.water, 300);
    assert.strictEqual(leo.water, 250);

    assert.ok(indexHtml.includes('id="sum-water"'));
    assert.ok(indexHtml.includes('data-champ-id="tetsu-4-6"'));
    assert.ok(indexHtml.includes('data-champ-id="boram-um"'));
    assert.ok(indexHtml.includes('data-champ-id="leo-moco"'));
  });

  // -----------------------------------------------------------
  // 2. RESTORED FEATURES & REGRESSION VERIFICATION
  // -----------------------------------------------------------
  console.log("\n--- 2. Restored Features & Regressions ---");

  await runCheck("Restored: Curadoria (View 4) with 8 products, coupon CALCCOFFEE10, category filtering", () => {
    assert.ok(indexHtml.includes('id="view-store"'));
    assert.ok(indexHtml.includes('id="products-feed"'));
    assert.ok(indexHtml.includes("CALCCOFFEE10"));

    const all = CoffeeStore.getProducts("all");
    const beans = CoffeeStore.getProducts("beans");
    const gear = CoffeeStore.getProducts("gear");

    assert.strictEqual(all.length, 8);
    assert.strictEqual(beans.length, 3);
    assert.strictEqual(gear.length, 5);
  });

  await runCheck("Restored: Diário de Extrações with FIFO capping at 20 entries & clearHistory", () => {
    assert.ok(indexHtml.includes('id="history-list-container"'));
    assert.ok(indexHtml.includes('id="btn-clear-history"'));

    let mockStorage = {};
    global.localStorage = {
      getItem: (k) => mockStorage[k] || null,
      setItem: (k, v) => { mockStorage[k] = String(v); },
      removeItem: (k) => { delete mockStorage[k]; }
    };

    CoffeeHistory.clearHistory();
    for (let i = 0; i < 25; i++) {
      CoffeeHistory.saveToHistory({ method: `Brew ${i}`, actualTime: 180 + i });
    }

    const history = CoffeeHistory.getHistory();
    assert.strictEqual(history.length, 20);
    assert.strictEqual(history[0].method, "Brew 24");

    CoffeeHistory.clearHistory();
    assert.strictEqual(CoffeeHistory.getHistory().length, 0);
  });

  await runCheck("Restored: Volume Quick Steppers in index.html and brew-view.js", () => {
    assert.ok(indexHtml.includes('class="volume-steppers"'));
    assert.ok(indexHtml.includes('data-water="200"'));
    assert.ok(indexHtml.includes('data-water="250"'));
    assert.ok(indexHtml.includes('data-water="300"'));
    assert.ok(indexHtml.includes('data-water="+50"'));
  });

  await runCheck("Restored: Method SVGs & Extraction Physics Banner", () => {
    assert.ok(indexHtml.includes('id="method-physics-banner"'));
    assert.ok(indexHtml.includes('id="method-physics-title"'));
    assert.ok(indexHtml.includes('id="method-physics-desc"'));
    assert.ok(indexHtml.includes('class="method-icon-wrap"'));
    assert.ok(indexHtml.includes('class="method-tag"'));
  });

  await runCheck("Restored: Bench Controls (Reset, Skip, Voice Demo)", () => {
    assert.ok(indexHtml.includes('id="btn-timer-reset"'));
    assert.ok(indexHtml.includes('id="btn-timer-skip"'));
    assert.ok(indexHtml.includes('id="btn-test-voice"'));
  });

  await runCheck("Restored: Telemetry ring buffer capped at 100 events", () => {
    let mockStorage = {};
    global.localStorage = {
      getItem: (k) => mockStorage[k] || null,
      setItem: (k, v) => { mockStorage[k] = String(v); },
      removeItem: (k) => { delete mockStorage[k]; }
    };

    for (let i = 0; i < 110; i++) {
      CoffeeAnalytics.trackBrewStart({ method: "MELITTA", index: i });
    }
    const events = CoffeeAnalytics.getEvents();
    assert.strictEqual(events.length, 100);
  });

  console.log("\n=======================================================");
  console.log(`INDEPENDENT AUDIT RESULT: ${passed} passed, ${failed} failed out of ${passed + failed} checks.`);
  console.log("=======================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL ERROR IN INDEPENDENT AUDIT:", err);
  process.exit(1);
});
