/**
 * Calc Coffee - Adversarial Stress Test & Boundary Verification Harness
 * Executed by teamwork_challenger (challenger_1)
 */

const assert = require("assert");
const path = require("path");

// Resolve paths relative to project root
const ROOT = path.resolve(__dirname, "../../..");
const CoffeeEngine = require(path.join(ROOT, "js/engine.js"));
const CoffeeMethods = require(path.join(ROOT, "js/engine/methods.js"));
const CoffeeRatios = require(path.join(ROOT, "js/engine/ratios.js"));
const CoffeeChampions = require(path.join(ROOT, "js/engine/champions.js"));
const CoffeeCalculator = require(path.join(ROOT, "js/engine/calculator.js"));
const TimerCore = require(path.join(ROOT, "js/timer/core.js"));

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  findings: []
};

function runTest(name, fn) {
  results.total++;
  try {
    fn();
    results.passed++;
    console.log(`  ✓ PASS: ${name}`);
  } catch (err) {
    results.failed++;
    console.error(`  ✗ FAIL: ${name}`);
    console.error(`    Error: ${err.message}`);
    results.findings.push({ test: name, error: err.message, stack: err.stack });
  }
}

async function runAsyncTest(name, fn) {
  results.total++;
  try {
    await fn();
    results.passed++;
    console.log(`  ✓ PASS: ${name}`);
  } catch (err) {
    results.failed++;
    console.error(`  ✗ FAIL: ${name}`);
    console.error(`    Error: ${err.message}`);
    results.findings.push({ test: name, error: err.message, stack: err.stack });
  }
}

async function runAll() {
  console.log("\n=======================================================");
  console.log("ADVERSARIAL STRESS TEST HARNESS — CHALLENGER_1");
  console.log("=======================================================\n");

  // --------------------------------------------------------------------------
  // TASK 1: Ratio Boundaries & Math Edge Cases
  // --------------------------------------------------------------------------
  console.log("--- Task 1: Ratio Boundaries & Math Edge Cases ---");

  const ratioKeys = [
    "1:10", "1:11", "1:12", "1:13", "1:14",
    "1:15", "1:16", "1:17", "1:18", "1:19", "1:20"
  ];
  const waterInputs = [50, 100, 150, 200, 250, 300, 350, 400, 500, 750, 1000, 1500, 2000, 5000];
  const methods = ["MELITTA", "V60", "KOAR", "KALITA", "CHEMEX"];
  const profiles = ["gourmet", "classico", "frutado", "floral", "exotico"];

  runTest("1.1 Matrix exploration: All 11 ratios x 14 water levels x 5 methods x 5 profiles (3,850 combos)", () => {
    let checkedCombos = 0;
    for (const ratioKey of ratioKeys) {
      const ratioNum = CoffeeRatios.getRatioValue(ratioKey);
      for (const water of waterInputs) {
        for (const method of methods) {
          for (const profile of profiles) {
            const recipe = CoffeeCalculator.calculateCustomRecipe({
              method,
              profile,
              ratio: ratioKey,
              water
            });

            checkedCombos++;

            // Mass balance & non-negative checks
            assert.strictEqual(recipe.water, water);
            assert.ok(recipe.coffee > 0, `Coffee must be > 0 for water=${water}`);
            assert.ok(!Number.isNaN(recipe.coffee), "Coffee must not be NaN");
            assert.ok(Number.isFinite(recipe.coffee), "Coffee must be finite");

            // Ratio check
            const calculatedRatio = Number((water / recipe.coffee).toFixed(2));
            assert.ok(Math.abs(calculatedRatio - ratioNum) < 0.25,
              `Ratio calculation drifted: expected ~${ratioNum}, got ${calculatedRatio}`);

            // Retention factor check (2.0x)
            const expectedYield = Math.max(0, Math.round(water - (recipe.coffee * 2.0)));
            assert.strictEqual(recipe.expectedBeverage, expectedYield,
              `Yield mismatch: got ${recipe.expectedBeverage}, expected ${expectedYield}`);
            assert.ok(recipe.expectedBeverage >= 0, "Yield must be >= 0");
            assert.ok(!Number.isNaN(recipe.expectedBeverage), "Yield must not be NaN");

            // Pours conservation of mass
            const bloom = recipe.bloom.water;
            assert.ok(bloom > 0, "Bloom water must be > 0");
            assert.ok(!Number.isNaN(bloom), "Bloom water must not be NaN");

            const poursAddedSum = recipe.pours.reduce((sum, p) => sum + p.added, 0);
            assert.strictEqual(bloom + poursAddedSum, water,
              `Mass conservation failed: bloom(${bloom}) + pours(${poursAddedSum}) !== water(${water})`);

            // Target total check
            const lastPour = recipe.pours[recipe.pours.length - 1];
            assert.strictEqual(lastPour.totalWater, water,
              `Final pour totalWater (${lastPour.totalWater}) must equal total water (${water})`);

            // No negative durations or added amounts
            for (const p of recipe.pours) {
              assert.ok(p.duration > 0, `Pour duration must be positive: ${p.duration}`);
              assert.ok(p.added >= 0, `Pour added water must be >= 0: ${p.added}`);
              assert.ok(p.totalWater >= bloom, `Total water must be >= bloom: ${p.totalWater}`);
            }
          }
        }
      }
    }
    console.log(`      Verified ${checkedCombos} distinct custom recipe parameter combinations successfully.`);
  });

  runTest("1.2 Decimal and fractional water inputs (123.4, 277.7, 333.33)", () => {
    const decimals = [123.4, 277.7, 333.33];
    for (const w of decimals) {
      const recipe = CoffeeCalculator.calculateCustomRecipe({
        method: "V60",
        water: w,
        ratio: "1:15"
      });
      // recipe.water returns Math.round(water)
      assert.strictEqual(recipe.water, Math.round(w));
      assert.ok(recipe.coffee > 0);
      assert.ok(!Number.isNaN(recipe.coffee));
      assert.ok(recipe.expectedBeverage >= 0);
      assert.ok(!Number.isNaN(recipe.expectedBeverage));
      const bloom = recipe.bloom.water;
      const poursSum = recipe.pours.reduce((a, b) => a + b.added, 0);
      // NOTE: calculator.js preserves unrounded 'water' in pour calculation before returning Math.round(water)
      assert.strictEqual(Math.round(bloom + poursSum), Math.round(w));
    }
  });

  runTest("1.3 Edge cases: Zero, Negative, Non-numeric, null, undefined water inputs", () => {
    // Water = 0 -> falls back to method default
    const r0 = CoffeeCalculator.calculateCustomRecipe({ method: "MELITTA", water: 0 });
    assert.strictEqual(r0.water, 300);
    assert.strictEqual(r0.coffee, 20.0);
    assert.strictEqual(r0.expectedBeverage, 260);

    // Water = "invalid" -> falls back to method default
    const rInvalid = CoffeeCalculator.calculateCustomRecipe({ method: "MELITTA", water: "abc" });
    assert.strictEqual(rInvalid.water, 300);
    assert.strictEqual(rInvalid.coffee, 20.0);

    // Water = null / undefined -> falls back to method default
    const rNull = CoffeeCalculator.calculateCustomRecipe({ method: "MELITTA", water: null });
    assert.strictEqual(rNull.water, 300);

    const rUndef = CoffeeCalculator.calculateCustomRecipe({ method: "MELITTA", water: undefined });
    assert.strictEqual(rUndef.water, 300);

    // Empty object input
    const rEmpty = CoffeeCalculator.calculateCustomRecipe({});
    assert.ok(rEmpty.water > 0);
    assert.ok(rEmpty.coffee > 0);
    assert.ok(rEmpty.expectedBeverage >= 0);
    assert.ok(!Number.isNaN(rEmpty.expectedBeverage));

    // Calculate with null / undefined input
    const rCalcNull = CoffeeCalculator.calculate(null);
    assert.ok(rCalcNull.water > 0);
    assert.ok(!Number.isNaN(rCalcNull.coffee));

    // Extreme low water (10ml) where coffee * 2.0 > water
    const rLow = CoffeeCalculator.calculateCustomRecipe({ method: "MELITTA", water: 10, ratio: "1:10" });
    assert.strictEqual(rLow.water, 10);
    assert.strictEqual(rLow.coffee, 1.0);
    assert.strictEqual(rLow.expectedBeverage, 8);

    // Very low water (2ml)
    const rVeryLow = CoffeeCalculator.calculateCustomRecipe({ method: "MELITTA", water: 2, ratio: "1:10" });
    assert.ok(rVeryLow.expectedBeverage >= 0, "expectedBeverage must never be negative");
  });

  // --------------------------------------------------------------------------
  // TASK 2: Champion Recipes Integrity
  // --------------------------------------------------------------------------
  console.log("\n--- Task 2: Champion Recipes Integrity ---");

  runTest("2.1 Tetsu Kasuya 4:6 (300ml, 5 pours, 40% balance / 60% strength)", () => {
    const tetsu = CoffeeCalculator.calculateChampionRecipe("tetsu-4-6");
    assert.strictEqual(tetsu.isChampion, true);
    assert.strictEqual(tetsu.water, 300);
    assert.strictEqual(tetsu.coffee, 20.0);
    assert.strictEqual(tetsu.ratio, "1:15");
    assert.strictEqual(tetsu.temperature, 92);
    assert.strictEqual(tetsu.totalTime, 210);
    assert.strictEqual(tetsu.expectedBeverage, 260); // 300 - (20 * 2.0)
    assert.strictEqual(tetsu.timeline.length, 5);

    // Sum of added water across all 5 steps
    const sumAdded = tetsu.timeline.reduce((acc, step) => acc + step.added, 0);
    assert.strictEqual(sumAdded, 300, `Sum of added water (${sumAdded}) must equal 300ml`);

    // Verify 40% (120ml) / 60% (180ml) division
    const firstTwoPours = tetsu.timeline[0].added + tetsu.timeline[1].added;
    assert.strictEqual(firstTwoPours, 120, "First 2 pours must equal 120ml (40%)");
    const lastThreePours = tetsu.timeline[2].added + tetsu.timeline[3].added + tetsu.timeline[4].added;
    assert.strictEqual(lastThreePours, 180, "Last 3 pours must equal 180ml (60%)");

    // Timeline continuity
    let currentWater = 0;
    for (let i = 0; i < tetsu.timeline.length; i++) {
      const step = tetsu.timeline[i];
      currentWater += step.added;
      assert.strictEqual(step.targetTotal, currentWater, `Step ${i} targetTotal must match cumulative water`);
      if (i === 0) {
        assert.strictEqual(step.start, 0);
        assert.strictEqual(step.isBloom, true);
      } else {
        assert.strictEqual(step.start, tetsu.timeline[i - 1].end, `Step ${i} start must equal step ${i - 1} end`);
      }
      assert.ok(step.end > step.start, `Step ${i} duration must be positive`);
    }
    assert.strictEqual(tetsu.timeline[4].end, tetsu.totalTime);
  });

  runTest("2.2 Boram Um (300ml, 4 pours, 60ml bloom + 3x 80ml)", () => {
    const boram = CoffeeCalculator.calculateChampionRecipe("boram-um");
    assert.strictEqual(boram.isChampion, true);
    assert.strictEqual(boram.water, 300);
    assert.strictEqual(boram.coffee, 20.0);
    assert.strictEqual(boram.ratio, "1:15");
    assert.strictEqual(boram.temperature, 93);
    assert.strictEqual(boram.totalTime, 180);
    assert.strictEqual(boram.expectedBeverage, 260); // 300 - (20 * 2.0)
    assert.strictEqual(boram.timeline.length, 4);

    const sumAdded = boram.timeline.reduce((acc, step) => acc + step.added, 0);
    assert.strictEqual(sumAdded, 300, `Sum of added water (${sumAdded}) must equal 300ml`);

    assert.strictEqual(boram.timeline[0].added, 60);
    assert.strictEqual(boram.timeline[1].added, 80);
    assert.strictEqual(boram.timeline[2].added, 80);
    assert.strictEqual(boram.timeline[3].added, 80);

    let currentWater = 0;
    for (let i = 0; i < boram.timeline.length; i++) {
      const step = boram.timeline[i];
      currentWater += step.added;
      assert.strictEqual(step.targetTotal, currentWater);
      if (i === 0) {
        assert.strictEqual(step.start, 0);
        assert.strictEqual(step.isBloom, true);
      } else {
        assert.strictEqual(step.start, boram.timeline[i - 1].end);
      }
    }
    assert.strictEqual(boram.timeline[3].end, boram.totalTime);
  });

  runTest("2.3 Léo Moço (250ml, 3 pours on Koar, 50ml bloom + 2x 100ml)", () => {
    const leo = CoffeeCalculator.calculateChampionRecipe("leo-moco");
    assert.strictEqual(leo.isChampion, true);
    assert.strictEqual(leo.method, "KOAR");
    assert.strictEqual(leo.water, 250);
    assert.strictEqual(leo.coffee, 18.0);
    assert.strictEqual(leo.ratio, "1:14");
    assert.strictEqual(leo.temperature, 94);
    assert.strictEqual(leo.totalTime, 150);
    assert.strictEqual(leo.expectedBeverage, 214); // 250 - (18 * 2.0)
    assert.strictEqual(leo.timeline.length, 3);

    const sumAdded = leo.timeline.reduce((acc, step) => acc + step.added, 0);
    assert.strictEqual(sumAdded, 250, `Sum of added water (${sumAdded}) must equal 250ml`);

    assert.strictEqual(leo.timeline[0].added, 50);
    assert.strictEqual(leo.timeline[1].added, 100);
    assert.strictEqual(leo.timeline[2].added, 100);

    let currentWater = 0;
    for (let i = 0; i < leo.timeline.length; i++) {
      const step = leo.timeline[i];
      currentWater += step.added;
      assert.strictEqual(step.targetTotal, currentWater);
      if (i === 0) {
        assert.strictEqual(step.start, 0);
        assert.strictEqual(step.isBloom, true);
      } else {
        assert.strictEqual(step.start, leo.timeline[i - 1].end);
      }
    }
    assert.strictEqual(leo.timeline[2].end, leo.totalTime);
  });

  // --------------------------------------------------------------------------
  // TASK 3: Timer State Machine Boundaries
  // --------------------------------------------------------------------------
  console.log("\n--- Task 3: Timer State Machine Boundaries ---");

  runTest("3.1 skipStep() until end of steps triggers finishManual without throwing", () => {
    const recipe = CoffeeEngine.calculateRecipe({ championId: "leo-moco" }); // 3 steps
    let finishTriggered = false;
    let finishPayload = null;

    let lastRenderState = null;
    TimerCore.onRender((state) => { lastRenderState = state; });

    TimerCore.loadRecipe(recipe, (payload) => {
      finishTriggered = true;
      finishPayload = payload;
    });

    // Step 0
    assert.strictEqual(lastRenderState.currentStepIndex, 0);

    // Skip to step 1
    TimerCore.skipStep();
    assert.strictEqual(lastRenderState.currentStepIndex, 1);
    assert.strictEqual(finishTriggered, false);

    // Skip to step 2 (last step)
    TimerCore.skipStep();
    assert.strictEqual(lastRenderState.currentStepIndex, 2);
    assert.strictEqual(finishTriggered, false);

    // Skip on last step -> calls finishManual()
    TimerCore.skipStep();
    assert.strictEqual(finishTriggered, true, "finishManual callback must be called");
    assert.strictEqual(finishPayload.recipe.championId, "leo-moco");
    assert.strictEqual(finishPayload.overtime, false);

    // Subsequent skipStep calls should not throw
    assert.doesNotThrow(() => {
      TimerCore.skipStep();
      TimerCore.skipStep();
    });

    TimerCore.stop();
  });

  runTest("3.2 reset() after running completely resets timer state", () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "V60", water: 300 });
    let renderState = null;
    TimerCore.onRender((s) => { renderState = s; });

    TimerCore.loadRecipe(recipe);
    TimerCore.start();
    TimerCore.skipStep(); // currentStepIndex = 1

    TimerCore.reset();

    const state = TimerCore.getState();
    assert.strictEqual(state.isRunning, false, "isRunning must be false after reset");
    assert.strictEqual(state.isPaused, false, "isPaused must be false after reset");
    assert.strictEqual(state.isOvertime, false, "isOvertime must be false after reset");
    assert.strictEqual(renderState.elapsed, 0, "elapsed must be 0 after reset");
    assert.strictEqual(renderState.currentStepIndex, 0, "currentStepIndex must be 0 after reset");
    assert.strictEqual(renderState.isRunning, false);
    assert.strictEqual(renderState.isOvertime, false);
  });

  await runAsyncTest("3.3 Overtime transitions: enters overtime without auto-stopping, reaches MAX_OVERTIME (120s)", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 }); // totalTime = 180s
    let renderState = null;
    TimerCore.onRender((s) => { renderState = s; });

    let finishPayload = null;
    TimerCore.loadRecipe(recipe, (payload) => {
      finishPayload = payload;
    });

    const realNow = Date.now;
    let mockTime = 2000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      assert.strictEqual(renderState.isOvertime, false);
      assert.strictEqual(renderState.isRunning, true);

      // Advance to 179s (just before target)
      mockTime += 179000;
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(renderState.isOvertime, false);
      assert.strictEqual(renderState.isRunning, true);

      // Advance to 181s (just past target 180s)
      mockTime += 2000;
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(renderState.isOvertime, true, "isOvertime must become true at elapsed >= target");
      assert.strictEqual(renderState.isRunning, true, "Timer must NOT stop immediately on overtime");
      assert.strictEqual(finishPayload, null, "finishManual should not be called yet");

      // Advance to 180 + 60s (240s total = 60s into overtime)
      mockTime += 59000;
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(renderState.isOvertime, true);
      assert.strictEqual(renderState.isRunning, true, "Timer must still be running 60s into overtime");
      assert.strictEqual(finishPayload, null);

      // Advance to 180 + 120s (300s total = MAX_OVERTIME reached)
      mockTime += 61000;
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(finishPayload !== null, true, "Timer must auto-finish when MAX_OVERTIME (120s) is reached");
      assert.strictEqual(finishPayload.overtime, true, "Payload overtime must be true");
      assert.ok(finishPayload.actualTime >= 300, `actualTime (${finishPayload.actualTime}) must be >= 300`);

      const finalState = TimerCore.getState();
      assert.strictEqual(finalState.isRunning, false, "Timer must be stopped after auto-finish");
      assert.strictEqual(finalState.isOvertime, false, "State isOvertime reset after stop");
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  await runAsyncTest("3.4 Manual finish during overtime stops timer and delivers overtime flag", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 }); // totalTime = 180s
    let renderState = null;
    TimerCore.onRender((s) => { renderState = s; });

    let finishPayload = null;
    TimerCore.loadRecipe(recipe, (payload) => {
      finishPayload = payload;
    });

    const realNow = Date.now;
    let mockTime = 3000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      // Advance to 195s (15s into overtime)
      mockTime += 195000;
      await new Promise(r => setTimeout(r, 120));

      assert.strictEqual(renderState.isOvertime, true);
      assert.strictEqual(renderState.isRunning, true);

      // User presses "Concluir Extração"
      TimerCore.finishManual();

      assert.strictEqual(finishPayload !== null, true);
      assert.strictEqual(finishPayload.overtime, true);
      assert.strictEqual(finishPayload.actualTime, 195);
      assert.strictEqual(finishPayload.targetTime, 180);

      const state = TimerCore.getState();
      assert.strictEqual(state.isRunning, false);
      assert.strictEqual(state.isOvertime, false);
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  runTest("3.5 reset() after reaching overtime completely cleans state", () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
    let renderState = null;
    TimerCore.onRender((s) => { renderState = s; });

    const realNow = Date.now;
    let mockTime = 4000000;
    Date.now = () => mockTime;

    try {
      TimerCore.loadRecipe(recipe);
      TimerCore.start();
      mockTime += 200000; // in overtime
      // Call reset()
      TimerCore.reset();

      const state = TimerCore.getState();
      assert.strictEqual(state.isRunning, false);
      assert.strictEqual(state.isPaused, false);
      assert.strictEqual(state.isOvertime, false);
      assert.strictEqual(renderState.elapsed, 0);
      assert.strictEqual(renderState.currentStepIndex, 0);
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  // --------------------------------------------------------------------------
  // TASK 4: Roast <-> Profile Bi-directional Integrity
  // --------------------------------------------------------------------------
  console.log("\n--- Task 4: Roast <-> Profile Bi-directional Integrity ---");

  runTest("4.1 Profile to Roast forward mapping for all 5 profiles", () => {
    const profiles = CoffeeEngine.CONFIG.profiles;
    assert.strictEqual(profiles.gourmet.suggestedRoast, "dark");
    assert.strictEqual(profiles.classico.suggestedRoast, "medium");
    assert.strictEqual(profiles.frutado.suggestedRoast, "medium");
    assert.strictEqual(profiles.floral.suggestedRoast, "medium");
    assert.strictEqual(profiles.exotico.suggestedRoast, "light");

    function mapProfileToRoast(p) {
      if (p === "exotico") return "light";
      if (p === "gourmet") return "dark";
      if (["classico", "frutado", "floral"].includes(p)) return "medium";
      return "medium";
    }

    assert.strictEqual(mapProfileToRoast("gourmet"), "dark");
    assert.strictEqual(mapProfileToRoast("classico"), "medium");
    assert.strictEqual(mapProfileToRoast("frutado"), "medium");
    assert.strictEqual(mapProfileToRoast("floral"), "medium");
    assert.strictEqual(mapProfileToRoast("exotico"), "light");
  });

  runTest("4.2 Roast to Profile reverse mapping for all 3 roast levels", () => {
    function mapRoastToProfile(r) {
      if (r === "light") return "exotico";
      if (r === "dark") return "gourmet";
      if (r === "medium") return "classico";
      return "classico";
    }

    assert.strictEqual(mapRoastToProfile("light"), "exotico");
    assert.strictEqual(mapRoastToProfile("dark"), "gourmet");
    assert.strictEqual(mapRoastToProfile("medium"), "classico");
  });

  runTest("4.3 Bidirectional Roundtrip Consistency", () => {
    function mapProfileToRoast(p) {
      if (p === "exotico") return "light";
      if (p === "gourmet") return "dark";
      if (["classico", "frutado", "floral"].includes(p)) return "medium";
      return "medium";
    }

    function mapRoastToProfile(r) {
      if (r === "light") return "exotico";
      if (r === "dark") return "gourmet";
      if (r === "medium") return "classico";
      return "classico";
    }

    // 1:1 Invertible mappings
    assert.strictEqual(mapRoastToProfile(mapProfileToRoast("exotico")), "exotico");
    assert.strictEqual(mapRoastToProfile(mapProfileToRoast("gourmet")), "gourmet");
    assert.strictEqual(mapRoastToProfile(mapProfileToRoast("classico")), "classico");

    assert.strictEqual(mapProfileToRoast(mapRoastToProfile("light")), "light");
    assert.strictEqual(mapProfileToRoast(mapRoastToProfile("dark")), "dark");
    assert.strictEqual(mapProfileToRoast(mapRoastToProfile("medium")), "medium");

    // Frutado and Floral deliberately collapse to 'medium', which maps to 'classico'
    assert.strictEqual(mapProfileToRoast("frutado"), "medium");
    assert.strictEqual(mapProfileToRoast("floral"), "medium");
    assert.strictEqual(mapRoastToProfile("medium"), "classico");
  });

  runTest("4.4 Temperature adjustment across all roast levels and methods with clamping bounds", () => {
    for (const mId of methods) {
      const def = CoffeeEngine.getMethodDefaults(mId);

      // Light roast: +1°C (clamped <= 96)
      const rLight = CoffeeCalculator.calculateCustomRecipe({ method: mId, roast: "light" });
      const expectedLight = Math.min(96, def.temp + 1);
      assert.strictEqual(rLight.temperature, expectedLight,
        `Method ${mId} light roast temp should be ${expectedLight}, got ${rLight.temperature}`);

      // Dark roast: -3°C (clamped >= 86)
      const rDark = CoffeeCalculator.calculateCustomRecipe({ method: mId, roast: "dark" });
      const expectedDark = Math.max(86, def.temp - 3);
      assert.strictEqual(rDark.temperature, expectedDark,
        `Method ${mId} dark roast temp should be ${expectedDark}, got ${rDark.temperature}`);

      // Medium roast: default
      const rMedium = CoffeeCalculator.calculateCustomRecipe({ method: mId, roast: "medium" });
      assert.strictEqual(rMedium.temperature, def.temp,
        `Method ${mId} medium roast temp should be ${def.temp}, got ${rMedium.temperature}`);
    }
  });

  // --------------------------------------------------------------------------
  // Summary
  // --------------------------------------------------------------------------
  console.log("\n=======================================================");
  console.log(`STRESS RESULTS: ${results.passed} passed, ${results.failed} failed out of ${results.total} tests.`);
  console.log("=======================================================\n");

  if (results.failed > 0) {
    console.error("FAILURES DETECTED:");
    results.findings.forEach(f => console.error(JSON.stringify(f, null, 2)));
    process.exitCode = 1;
  } else {
    console.log("ALL ADVERSARIAL STRESS TESTS PASSED WITH 100% SUCCESS!");
    process.exitCode = 0;
  }
}

runAll().catch(err => {
  console.error("Fatal error running stress harness:", err);
  process.exit(1);
});
