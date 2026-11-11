/**
 * Calc Coffee — Final Gate 2 Adversarial Verification Harness
 * Author: teamwork_challenger (Gate 2 Challenger)
 * 
 * Verifies:
 * 1. Overtime Delivery Verification (TimerCore + finishManual + MAX_OVERTIME auto-stop)
 * 2. Roast <-> Profile Synchronization Verification (helpers, temperature calculation, DOM/state binding)
 * 3. Master Test Suite Execution (38/38 unit tests)
 * 4. Architectural & Code Guardrails (< 200 lines, Zero var, Syntax check, DOM integrity)
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const PROJECT_ROOT = path.resolve(__dirname, "../../..");

let passedCount = 0;
let failedCount = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✓ PASS: ${name}`);
    passedCount++;
  } catch (err) {
    console.error(`  ✗ FAIL: ${name}`);
    console.error(`    ${err.message}`);
    if (err.stack) {
      const lines = err.stack.split("\n").slice(1, 4).join("\n");
      console.error(`    ${lines}`);
    }
    failedCount++;
  }
}

console.log("\n=======================================================");
console.log("FINAL GATE 2 ADVERSARIAL VERIFICATION — CALC COFFEE");
console.log("=======================================================\n");

// Load Modules under test
const CoffeeEngine = require(path.join(PROJECT_ROOT, "js/engine.js"));
const CoffeeRatios = require(path.join(PROJECT_ROOT, "js/engine/ratios.js"));
const CoffeeMethods = require(path.join(PROJECT_ROOT, "js/engine/methods.js"));
const CoffeeChampions = require(path.join(PROJECT_ROOT, "js/engine/champions.js"));
const TimerCore = require(path.join(PROJECT_ROOT, "js/timer/core.js"));
const BrewTimer = require(path.join(PROJECT_ROOT, "js/timer.js"));

// Mock Audio & WakeLock for headless environment
const TimerAudio = require(path.join(PROJECT_ROOT, "js/timer/audio.js"));
TimerAudio.unlockAudio = () => {};
TimerAudio.playStepAlert = () => {};
TimerAudio.playHumanVoice = () => {};
TimerAudio.stopAudio = () => {};

async function runAll() {
  // -------------------------------------------------------------
  // SECTION 1: OVERTIME DELIVERY VERIFICATION
  // -------------------------------------------------------------
  console.log("--- Section 1: Overtime Delivery & Timer State Integrity ---");

  await test("1.1 TimerCore finishManual() during overtime delivers { overtime: true }", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 }); // totalTime = 180s
    let callbackData = null;
    TimerCore.loadRecipe(recipe, (res) => { callbackData = res; });

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      // Advance mock time past 180s to 205s (25s into overtime)
      mockTime += 205000;

      // Wait for tick interval
      await new Promise((resolve) => setTimeout(resolve, 150));

      // Empirically verify state is in overtime before finishing
      const stateBefore = TimerCore.getState();
      assert.strictEqual(stateBefore.isRunning, true, "Timer must be running");
      assert.strictEqual(stateBefore.isOvertime, true, "Timer must have entered overtime");

      // Invoke finishManual()
      TimerCore.finishManual();

      // Verify callback payload
      assert.notStrictEqual(callbackData, null, "Callback must have been called");
      assert.strictEqual(callbackData.overtime, true, "Payload overtime must be TRUE");
      assert.strictEqual(callbackData.actualTime >= 180, true, `actualTime (${callbackData.actualTime}) must be >= 180`);
      assert.strictEqual(callbackData.targetTime, 180, "targetTime must be 180");
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  await test("1.2 TimerCore finishManual() BEFORE overtime delivers { overtime: false }", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 }); // totalTime = 180s
    let callbackData = null;
    TimerCore.loadRecipe(recipe, (res) => { callbackData = res; });

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      // Advance mock time to 120s (well before 180s)
      mockTime += 120000;

      await new Promise((resolve) => setTimeout(resolve, 150));

      const stateBefore = TimerCore.getState();
      assert.strictEqual(stateBefore.isOvertime, false, "Timer must NOT be in overtime at 120s");

      TimerCore.finishManual();

      assert.notStrictEqual(callbackData, null, "Callback must be invoked");
      assert.strictEqual(callbackData.overtime, false, "Payload overtime must be FALSE");
      assert.strictEqual(callbackData.actualTime, 120, "actualTime must be 120");
      assert.strictEqual(callbackData.targetTime, 180, "targetTime must be 180");
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  await test("1.3 TimerCore finishManual() while PAUSED during overtime delivers { overtime: true }", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "V60", water: 300 }); // totalTime = 180s
    let callbackData = null;
    TimerCore.loadRecipe(recipe, (res) => { callbackData = res; });

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      // Advance to 190s (overtime)
      mockTime += 190000;
      await new Promise((resolve) => setTimeout(resolve, 150));

      // User pauses in overtime
      TimerCore.pause();
      const pausedState = TimerCore.getState();
      assert.strictEqual(pausedState.isPaused, true, "Timer must be paused");
      assert.strictEqual(pausedState.isRunning, false, "Timer isRunning must be false");
      assert.strictEqual(pausedState.isOvertime, true, "Timer isOvertime must remain true while paused");

      // User clicks finish while paused
      TimerCore.finishManual();

      assert.notStrictEqual(callbackData, null);
      assert.strictEqual(callbackData.overtime, true, "Payload overtime must be true even when finished while paused");
      assert.strictEqual(callbackData.actualTime, 190);
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  await test("1.4 Auto-stop at MAX_OVERTIME (+120s = 300s) delivers { overtime: true }", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 }); // totalTime = 180s
    let callbackData = null;
    TimerCore.loadRecipe(recipe, (res) => { callbackData = res; });

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      // Advance mock time past 180 + 120 = 300s (e.g. 302s)
      mockTime += 302000;

      // Give tick a cycle to auto-trigger finishManual()
      await new Promise((resolve) => setTimeout(resolve, 200));

      assert.notStrictEqual(callbackData, null, "Auto-stop must have invoked callback");
      assert.strictEqual(callbackData.overtime, true, "Auto-stop at MAX_OVERTIME must deliver overtime: true");
      assert.strictEqual(callbackData.actualTime >= 300, true, "actualTime must be >= 300s");
      assert.strictEqual(TimerCore.getState().isRunning, false, "Timer must be stopped after MAX_OVERTIME");
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  await test("1.5 reset() and stop() completely purge overtime flag and state", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
    TimerCore.loadRecipe(recipe);

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      mockTime += 200000;
      await new Promise((resolve) => setTimeout(resolve, 150));
      assert.strictEqual(TimerCore.getState().isOvertime, true);

      // Calling reset()
      TimerCore.reset();
      const state = TimerCore.getState();
      assert.strictEqual(state.isRunning, false, "isRunning must be false after reset");
      assert.strictEqual(state.isPaused, false, "isPaused must be false after reset");
      assert.strictEqual(state.isOvertime, false, "isOvertime must be false after reset");
    } finally {
      Date.now = realNow;
    }
  });

  await test("1.6 Starting a new brew after previous overtime starts fresh with isOvertime: false", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
    TimerCore.loadRecipe(recipe);

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      mockTime += 200000;
      await new Promise((resolve) => setTimeout(resolve, 150));
      assert.strictEqual(TimerCore.getState().isOvertime, true);

      TimerCore.finishManual();
      assert.strictEqual(TimerCore.getState().isOvertime, false);

      // Start second brew
      TimerCore.loadRecipe(recipe);
      TimerCore.start();
      assert.strictEqual(TimerCore.getState().isOvertime, false, "New brew must start with isOvertime: false");
      assert.strictEqual(TimerCore.getState().isRunning, true);
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  await test("1.7 skipStep() on final step during overtime calls finishManual() with overtime: true", async () => {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
    let callbackData = null;
    TimerCore.loadRecipe(recipe, (res) => { callbackData = res; });

    const realNow = Date.now;
    let mockTime = 1000000;
    Date.now = () => mockTime;

    try {
      TimerCore.start();
      // Fast forward past all steps into overtime (200s)
      mockTime += 200000;
      await new Promise((resolve) => setTimeout(resolve, 150));
      assert.strictEqual(TimerCore.getState().isOvertime, true);

      // Advance step pointer to the end if not already
      while (TimerCore.getState().isRunning) {
        TimerCore.skipStep();
      }

      assert.notStrictEqual(callbackData, null, "Callback must be invoked");
      assert.strictEqual(callbackData.overtime, true, "Payload overtime must be true");
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
  });

  // -------------------------------------------------------------
  // SECTION 2: ROAST <-> PROFILE SYNCHRONIZATION VERIFICATION
  // -------------------------------------------------------------
  console.log("\n--- Section 2: Roast <-> Profile Synchronization & Math ---");

  await test("2.1 Forward mapping getRoastForProfile() matches specification", async () => {
    assert.strictEqual(CoffeeRatios.getRoastForProfile("classico"), "medium");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("frutado"), "medium");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("floral"), "medium");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("exotico"), "light");
    assert.strictEqual(CoffeeRatios.getRoastForProfile("gourmet"), "dark");

    // Fallback test
    assert.strictEqual(CoffeeRatios.getRoastForProfile("unknown_profile"), "medium");
  });

  await test("2.2 Reverse mapping getProfileForRoast() matches specification", async () => {
    assert.strictEqual(CoffeeRatios.getProfileForRoast("light"), "exotico");
    assert.strictEqual(CoffeeRatios.getProfileForRoast("dark"), "gourmet");
    assert.strictEqual(CoffeeRatios.getProfileForRoast("medium"), "classico");

    // Fallback test
    assert.strictEqual(CoffeeRatios.getProfileForRoast("unknown_roast"), "classico");
  });

  await test("2.3 Water temperature accurately recalculated for all profiles & roasts", async () => {
    const methods = ["MELITTA", "V60", "KOAR", "KALITA", "CHEMEX"];

    methods.forEach((m) => {
      const methodDef = CoffeeMethods.getMethod(m);
      const base = methodDef.defaultTemp;

      // Medium roast (classico, frutado, floral) -> base temp
      ["classico", "frutado", "floral"].forEach((prof) => {
        const roast = CoffeeRatios.getRoastForProfile(prof);
        const rec = CoffeeEngine.calculateRecipe({ method: m, profile: prof, roast: roast, water: 300 });
        assert.strictEqual(rec.temperature, base, `${m} with ${prof} (${roast}) must have ${base}°C, got ${rec.temperature}°C`);
      });

      // Light roast (exotico) -> base + 1 (clamped <= 96)
      const expectedLight = Math.min(96, base + 1);
      const recLight = CoffeeEngine.calculateRecipe({
        method: m,
        profile: "exotico",
        roast: CoffeeRatios.getRoastForProfile("exotico"),
        water: 300
      });
      assert.strictEqual(recLight.temperature, expectedLight, `${m} with exotico must have ${expectedLight}°C`);

      // Dark roast (gourmet) -> base - 3 (clamped >= 86)
      const expectedDark = Math.max(86, base - 3);
      const recDark = CoffeeEngine.calculateRecipe({
        method: m,
        profile: "gourmet",
        roast: CoffeeRatios.getRoastForProfile("gourmet"),
        water: 300
      });
      assert.strictEqual(recDark.temperature, expectedDark, `${m} with gourmet must have ${expectedDark}°C`);
    });
  });

  await test("2.4 DOM & State interaction simulation in BrewView", async () => {
    // Simulate browser DOM environment for brew-view.js
    const domListeners = {};
    function makeMockElement(id, initialValue = "") {
      const el = {
        id,
        value: initialValue,
        innerText: "",
        style: {},
        classList: {
          add: () => {},
          remove: () => {}
        },
        addEventListener: (evt, handler) => {
          if (!domListeners[id]) domListeners[id] = {};
          domListeners[id][evt] = handler;
        },
        getAttribute: () => null,
        dataset: {}
      };
      return el;
    }

    const mockDom = {
      "tab-mode-custom": makeMockElement("tab-mode-custom"),
      "tab-mode-champions": makeMockElement("tab-mode-champions"),
      "section-custom-params": makeMockElement("section-custom-params"),
      "section-champions-params": makeMockElement("section-champions-params"),
      "input-water": makeMockElement("input-water", "300"),
      "select-ratio": makeMockElement("select-ratio", "1:15"),
      "select-profile": makeMockElement("select-profile", "classico"),
      "select-roast": makeMockElement("select-roast", "medium"),
      "method-physics-title": makeMockElement("method-physics-title"),
      "method-physics-desc": makeMockElement("method-physics-desc"),
      "sum-method-name": makeMockElement("sum-method-name"),
      "sum-coffee": makeMockElement("sum-coffee"),
      "sum-water": makeMockElement("sum-water"),
      "sum-temp": makeMockElement("sum-temp"),
      "sum-time": makeMockElement("sum-time"),
      "btn-start-bench": makeMockElement("btn-start-bench")
    };

    const oldDoc = global.document;
    const oldSelf = global.self;

    global.document = {
      getElementById: (id) => mockDom[id] || null,
      querySelectorAll: () => []
    };
    global.self = global;
    global.CoffeeEngine = CoffeeEngine;
    global.CoffeeRatios = CoffeeRatios;

    try {
      // Load BrewView module factory
      delete require.cache[require.resolve(path.join(PROJECT_ROOT, "js/ui/brew-view.js"))];
      const BrewView = require(path.join(PROJECT_ROOT, "js/ui/brew-view.js"));

      BrewView.init();

      // Initial state check
      let recipe = BrewView.getCalculatedRecipe();
      assert.strictEqual(recipe.temperature, 93, "Initial Melitta classico should be 93°C");
      assert.strictEqual(mockDom["select-profile"].value, "classico");
      assert.strictEqual(mockDom["select-roast"].value, "medium");

      // 1. User switches roast to 'dark'
      mockDom["select-roast"].value = "dark";
      domListeners["select-roast"]["change"]({ target: { value: "dark" } });

      // Profile select should have updated to 'gourmet'
      assert.strictEqual(mockDom["select-profile"].value, "gourmet", "select-profile DOM must be gourmet");
      recipe = BrewView.getCalculatedRecipe();
      assert.strictEqual(recipe.profile, "gourmet", "currentState.profile must be gourmet");
      assert.strictEqual(recipe.roast, "dark", "currentState.roast must be dark");
      assert.strictEqual(recipe.temperature, 90, "Melitta with dark roast must be 90°C");
      assert.strictEqual(mockDom["sum-temp"].innerText, "90°C");

      // 2. User switches profile to 'floral' (Medium roast profile)
      mockDom["select-profile"].value = "floral";
      domListeners["select-profile"]["change"]({ target: { value: "floral" } });

      // Roast select should have updated to 'medium', AND currentState.roast must NOT be stale 'dark'
      assert.strictEqual(mockDom["select-roast"].value, "medium", "select-roast DOM must be medium");
      recipe = BrewView.getCalculatedRecipe();
      assert.strictEqual(recipe.profile, "floral", "currentState.profile must be floral");
      assert.strictEqual(recipe.roast, "medium", "currentState.roast must be medium");
      assert.strictEqual(recipe.temperature, 93, "Melitta with floral must be 93°C (NOT 90°C stale dark!)");
      assert.strictEqual(mockDom["sum-temp"].innerText, "93°C");

      // 3. User switches profile to 'exotico' (Light roast profile)
      mockDom["select-profile"].value = "exotico";
      domListeners["select-profile"]["change"]({ target: { value: "exotico" } });

      assert.strictEqual(mockDom["select-roast"].value, "light", "select-roast DOM must be light");
      recipe = BrewView.getCalculatedRecipe();
      assert.strictEqual(recipe.profile, "exotico");
      assert.strictEqual(recipe.roast, "light");
      assert.strictEqual(recipe.temperature, 94, "Melitta with exotico must be 94°C");
      assert.strictEqual(mockDom["sum-temp"].innerText, "94°C");

      // 4. User switches profile to 'gourmet' (Dark roast profile)
      mockDom["select-profile"].value = "gourmet";
      domListeners["select-profile"]["change"]({ target: { value: "gourmet" } });

      assert.strictEqual(mockDom["select-roast"].value, "dark", "select-roast DOM must be dark");
      recipe = BrewView.getCalculatedRecipe();
      assert.strictEqual(recipe.profile, "gourmet");
      assert.strictEqual(recipe.roast, "dark");
      assert.strictEqual(recipe.temperature, 90, "Melitta with gourmet must be 90°C");
      assert.strictEqual(mockDom["sum-temp"].innerText, "90°C");

      // 5. User switches profile to 'frutado' (Medium roast profile)
      mockDom["select-profile"].value = "frutado";
      domListeners["select-profile"]["change"]({ target: { value: "frutado" } });

      assert.strictEqual(mockDom["select-roast"].value, "medium", "select-roast DOM must be medium");
      recipe = BrewView.getCalculatedRecipe();
      assert.strictEqual(recipe.profile, "frutado");
      assert.strictEqual(recipe.roast, "medium");
      assert.strictEqual(recipe.temperature, 93, "Melitta with frutado must be 93°C");
      assert.strictEqual(mockDom["sum-temp"].innerText, "93°C");
    } finally {
      global.document = oldDoc;
      global.self = oldSelf;
    }
  });

  // -------------------------------------------------------------
  // SECTION 3: MASTER TEST SUITE EXECUTION & GUARDRAILS
  // -------------------------------------------------------------
  console.log("\n--- Section 3: Master Test Suite & Architectural Guardrails ---");

  await test("3.1 Master test suite execution (node tests/test-suite.js)", async () => {
    const result = execSync("node tests/test-suite.js", {
      cwd: PROJECT_ROOT,
      encoding: "utf8"
    });
    assert(result.includes("RESULTADO: 38 de 38 testes passaram com 100% de sucesso! (0 falhas)"),
      "Master test suite must report 38/38 passing tests with 0 failures.");
    assert(!result.includes("FAIL"), "Master test output must have zero FAIL occurrences.");
  });

  await test("3.2 File line count guardrail (< 200 lines per file)", async () => {
    function getAllFiles(dir, exts) {
      let files = [];
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const ent of entries) {
        const fullPath = path.join(dir, ent.name);
        if (ent.isDirectory()) {
          if (ent.name !== "node_modules" && !ent.name.startsWith(".")) {
            files = files.concat(getAllFiles(fullPath, exts));
          }
        } else if (ent.isFile() && exts.some(ext => ent.name.endsWith(ext))) {
          files.push(fullPath);
        }
      }
      return files;
    }

    const jsFiles = getAllFiles(path.join(PROJECT_ROOT, "js"), [".js"]);
    const cssFiles = getAllFiles(path.join(PROJECT_ROOT, "css"), [".css"]);
    const testFiles = getAllFiles(path.join(PROJECT_ROOT, "tests"), [".js"]);
    const rootFiles = [
      path.join(PROJECT_ROOT, "index.html"),
      path.join(PROJECT_ROOT, "sw.js"),
      path.join(PROJECT_ROOT, "serve.js")
    ];

    const allAudited = [...jsFiles, ...cssFiles, ...testFiles, ...rootFiles];
    const violations = [];

    allAudited.forEach((fp) => {
      const content = fs.readFileSync(fp, "utf8");
      const lineCount = content.split("\n").length;
      const rel = path.relative(PROJECT_ROOT, fp);
      if (lineCount >= 200) {
        violations.push(`${rel}: ${lineCount} lines (>= 200)`);
      }
    });

    assert.strictEqual(violations.length, 0, `Line count guardrail violations:\n${violations.join("\n")}`);
  });

  await test("3.3 Zero 'var' keyword across all JavaScript source & test files", async () => {
    function getAllJsFiles(dir) {
      let files = [];
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const ent of entries) {
        const fullPath = path.join(dir, ent.name);
        if (ent.isDirectory()) {
          if (ent.name !== "node_modules" && !ent.name.startsWith(".")) {
            files = files.concat(getAllJsFiles(fullPath));
          }
        } else if (ent.isFile() && ent.name.endsWith(".js")) {
          files.push(fullPath);
        }
      }
      return files;
    }

    const allJs = [
      ...getAllJsFiles(path.join(PROJECT_ROOT, "js")),
      ...getAllJsFiles(path.join(PROJECT_ROOT, "tests")),
      path.join(PROJECT_ROOT, "sw.js"),
      path.join(PROJECT_ROOT, "serve.js")
    ];

    const varViolations = [];
    allJs.forEach((fp) => {
      const content = fs.readFileSync(fp, "utf8");
      const matches = content.match(/\bvar\s+[a-zA-Z0-9_$]+/g);
      if (matches) {
        const rel = path.relative(PROJECT_ROOT, fp);
        varViolations.push(`${rel}: found ${matches.length} var declaration(s) (${matches.join(", ")})`);
      }
    });

    assert.strictEqual(varViolations.length, 0, `Zero var violations found:\n${varViolations.join("\n")}`);
  });

  await test("3.4 Syntax validity (node --check) across all project JavaScript files", async () => {
    function getAllJsFiles(dir) {
      let files = [];
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const ent of entries) {
        const fullPath = path.join(dir, ent.name);
        if (ent.isDirectory()) {
          if (ent.name !== "node_modules" && !ent.name.startsWith(".")) {
            files = files.concat(getAllJsFiles(fullPath));
          }
        } else if (ent.isFile() && ent.name.endsWith(".js")) {
          files.push(fullPath);
        }
      }
      return files;
    }

    const allJs = [
      ...getAllJsFiles(path.join(PROJECT_ROOT, "js")),
      ...getAllJsFiles(path.join(PROJECT_ROOT, "tests")),
      path.join(PROJECT_ROOT, "sw.js"),
      path.join(PROJECT_ROOT, "serve.js")
    ];

    allJs.forEach((fp) => {
      try {
        execSync(`node --check "${fp}"`, { stdio: "pipe" });
      } catch (err) {
        const rel = path.relative(PROJECT_ROOT, fp);
        assert.fail(`Syntax error in ${rel}: ${err.message}`);
      }
    });
  });

  await test("3.5 DOM Specification & Acceptance Criteria Integrity in index.html", async () => {
    const html = fs.readFileSync(path.join(PROJECT_ROOT, "index.html"), "utf8");

    // 1. #btn-clear-history must exist in DOM
    assert(html.includes('id="btn-clear-history"'), "#btn-clear-history must exist in index.html");

    // 2. Percolation methods order: Melitta (1º), V60 (2º), Koar (3º), Kalita (4º), Chemex (5º)
    const melittaIdx = html.indexOf('data-method="MELITTA"');
    const v60Idx = html.indexOf('data-method="V60"');
    const koarIdx = html.indexOf('data-method="KOAR"');
    const kalitaIdx = html.indexOf('data-method="KALITA"');
    const chemexIdx = html.indexOf('data-method="CHEMEX"');

    assert(melittaIdx !== -1 && v60Idx !== -1 && koarIdx !== -1 && kalitaIdx !== -1 && chemexIdx !== -1,
      "All 5 percolation methods must exist in index.html");
    assert(melittaIdx < v60Idx && v60Idx < koarIdx && koarIdx < kalitaIdx && kalitaIdx < chemexIdx,
      "Percolation methods must appear in exact order: Melitta, V60, Koar, Kalita, Chemex");

    // 3. Ratio selector range from 1:10 to 1:20 (11 options)
    const expectedRatios = ["1:10", "1:11", "1:12", "1:13", "1:14", "1:15", "1:16", "1:17", "1:18", "1:19", "1:20"];
    expectedRatios.forEach((r) => {
      assert(html.includes(`value="${r}"`), `Ratio selector must include option ${r}`);
    });

    // 4. Extraction profiles order: Gourmet (1º), Clássico (2º), Frutado (3º), Floral (4º), Exótico (5º)
    const gourmetIdx = html.indexOf('value="gourmet"');
    const classicoIdx = html.indexOf('value="classico"');
    const frutadoIdx = html.indexOf('value="frutado"');
    const floralIdx = html.indexOf('value="floral"');
    const exoticoIdx = html.indexOf('value="exotico"');

    assert(gourmetIdx !== -1 && classicoIdx !== -1 && frutadoIdx !== -1 && floralIdx !== -1 && exoticoIdx !== -1,
      "All 5 profiles must exist in index.html");
    assert(gourmetIdx < classicoIdx && classicoIdx < frutadoIdx && frutadoIdx < floralIdx && floralIdx < exoticoIdx,
      "Profiles must appear in order: Gourmet, Clássico, Frutado, Floral, Exótico");

    // 5. Bottom Navigation: 4 tabs (brew, timer, coach, store) with data-tab attributes
    assert(html.includes('data-tab="brew"'), "Bottom nav must have brew tab");
    assert(html.includes('data-tab="timer"'), "Bottom nav must have timer tab");
    assert(html.includes('data-tab="coach"'), "Bottom nav must have coach tab");
    assert(html.includes('data-tab="store"'), "Bottom nav must have store tab");

    // 6. Champion recipe cards: Tetsu, Boram, Léo Moço
    assert(html.includes('data-champ-id="tetsu-4-6"'), "Tetsu Kasuya 4:6 card must exist");
    assert(html.includes('data-champ-id="boram-um"'), "Boram Um card must exist");
    assert(html.includes('data-champ-id="leo-moco"'), "Léo Moço card must exist");

    // 7. Timer Overtime button & styling
    assert(html.includes('id="btn-timer-finish"'), "Manual finish button (#btn-timer-finish) must exist");
    assert(html.includes('id="timer-overtime-badge"'), "Overtime badge element must exist");
  });

  // -------------------------------------------------------------
  // SECTION 4: HISTORY CLEAR & SENSORY COACH STRESS
  // -------------------------------------------------------------
  console.log("\n--- Section 4: History Clear & Sensory Coach Stress ---");

  await test("4.1 History clear button in CoachView clears CoffeeHistory and updates DOM", async () => {
    const mockStorage = {};
    const domListeners = {};
    function makeMockElement(id) {
      return {
        id,
        innerHTML: "",
        innerText: "",
        style: {},
        classList: { add: () => {}, remove: () => {} },
        addEventListener: (evt, handler) => {
          if (!domListeners[id]) domListeners[id] = {};
          domListeners[id][evt] = handler;
        }
      };
    }

    const mockElements = {
      "btn-clear-history": makeMockElement("btn-clear-history"),
      "history-list-container": makeMockElement("history-list-container"),
      "coach-brew-context": makeMockElement("coach-brew-context"),
      "coach-ai-streaming-box": makeMockElement("coach-ai-streaming-box"),
      "coach-ai-response-content": makeMockElement("coach-ai-response-content"),
      "gear-recommendation-card": makeMockElement("gear-recommendation-card"),
      "gear-rec-title": makeMockElement("gear-rec-title"),
      "gear-rec-tip": makeMockElement("gear-rec-tip")
    };

    const oldDoc = global.document;
    const oldStorage = global.localStorage;

    global.document = {
      getElementById: (id) => mockElements[id] || null,
      querySelectorAll: () => []
    };
    global.localStorage = {
      getItem: (k) => mockStorage[k] || null,
      setItem: (k, v) => { mockStorage[k] = String(v); },
      removeItem: (k) => { delete mockStorage[k]; },
      clear: () => { for (const k in mockStorage) delete mockStorage[k]; }
    };

    try {
      const CoffeeHistory = require(path.join(PROJECT_ROOT, "js/coach/history.js"));
      global.CoffeeHistory = CoffeeHistory;

      // Seed 5 history items
      for (let i = 0; i < 5; i++) {
        CoffeeHistory.saveToHistory({
          method: "Melitta",
          ratio: "1:15",
          actualTime: 180 + i,
          feedbackKey: "balanced",
          ey: 19.5
        });
      }

      assert.strictEqual(CoffeeHistory.getHistory().length, 5, "History should have 5 items before clear");

      delete require.cache[require.resolve(path.join(PROJECT_ROOT, "js/ui/coach-view.js"))];
      const CoachView = require(path.join(PROJECT_ROOT, "js/ui/coach-view.js"));

      CoachView.init();

      // Trigger click on #btn-clear-history
      assert(domListeners["btn-clear-history"] && domListeners["btn-clear-history"]["click"],
        "Click listener must be registered on #btn-clear-history");
      domListeners["btn-clear-history"]["click"]();

      // Verify history is empty
      assert.strictEqual(CoffeeHistory.getHistory().length, 0, "History must be 0 after clicking clear button");
      assert(mockElements["history-list-container"].innerHTML.includes("Nenhum preparo registrado"),
        "DOM must show empty placeholder message after clear");
    } finally {
      global.document = oldDoc;
      global.localStorage = oldStorage;
    }
  });

  // -------------------------------------------------------------
  // SECTION 5: ENGINE DEFENSIVE BOUNDARIES & MALFORMED INPUTS
  // -------------------------------------------------------------
  console.log("\n--- Section 5: Engine Defensive Boundaries & Malformed Inputs ---");

  await test("5.1 CoffeeEngine handles malformed and extreme parameters safely", async () => {
    // Undefined/null input
    const emptyRec = CoffeeEngine.calculateRecipe();
    assert.strictEqual(emptyRec.coffee > 0, true, "Empty input must use safe defaults");
    assert.strictEqual(emptyRec.water, 300, "Empty input default water is 300");

    // Extreme high water
    const hugeRec = CoffeeEngine.calculateRecipe({ method: "V60", water: 10000 });
    assert.strictEqual(hugeRec.water, 10000);
    assert.strictEqual(hugeRec.coffee, Number((10000 / 15).toFixed(1)));
    assert.strictEqual(hugeRec.pours[hugeRec.pours.length - 1].totalWater, 10000);

    // String water input with explicit ratio
    const strRecExplicit = CoffeeEngine.calculateRecipe({ method: "KOAR", water: "250", ratio: "1:14" });
    assert.strictEqual(strRecExplicit.water, 250);
    assert.strictEqual(strRecExplicit.coffee, 17.9);

    // String water input with profile fallback
    const strRecFallback = CoffeeEngine.calculateRecipe({ method: "KOAR", water: "250" });
    assert.strictEqual(strRecFallback.water, 250);
    assert.strictEqual(strRecFallback.coffee, 16.7);
  });

  await test("5.2 Telemetry buffer strictly caps at 100 events under rapid fire", async () => {
    const mockStorage = {};
    const oldStorage = global.localStorage;
    global.localStorage = {
      getItem: (k) => mockStorage[k] || null,
      setItem: (k, v) => { mockStorage[k] = String(v); },
      removeItem: (k) => { delete mockStorage[k]; },
      clear: () => { for (const k in mockStorage) delete mockStorage[k]; }
    };

    try {
      delete require.cache[require.resolve(path.join(PROJECT_ROOT, "js/analytics.js"))];
      const CoffeeAnalytics = require(path.join(PROJECT_ROOT, "js/analytics.js"));

      for (let i = 0; i < 250; i++) {
        CoffeeAnalytics.trackBrewStart({ method: "MELITTA", index: i });
      }

      const events = CoffeeAnalytics.getEvents();
      assert.strictEqual(events.length, 100, `Buffer must be capped at exactly 100 events, got ${events.length}`);
      // FIFO check: the latest event must have index 249
      assert.strictEqual(events[events.length - 1].properties.index, 249);
    } finally {
      global.localStorage = oldStorage;
    }
  });

  // -------------------------------------------------------------
  // SUMMARY & EXIT CODE
  // -------------------------------------------------------------
  console.log("\n=======================================================");
  console.log(`GATE 2 SUMMARY: ${passedCount} passed, ${failedCount} failed`);
  console.log("=======================================================");

  if (failedCount > 0) {
    console.error(`VERDICT: REQUEST_CHANGES (${failedCount} failure(s) detected)\n`);
    process.exit(1);
  } else {
    console.log("VERDICT: APPROVE (100% verification passed)\n");
    process.exit(0);
  }
}

runAll().catch((err) => {
  console.error("Unhandled error in test runner:", err);
  process.exit(1);
});
