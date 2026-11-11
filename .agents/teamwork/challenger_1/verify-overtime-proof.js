/**
 * Proof of root cause for TimerCore finishManual overtime bug
 */

const assert = require("assert");
const path = require("path");

const ROOT = path.resolve(__dirname, "../../..");
const CoffeeEngine = require(path.join(ROOT, "js/engine.js"));
const TimerCore = require(path.join(ROOT, "js/timer/core.js"));

console.log("Demonstrating TimerCore finishManual() overtime bug:");

const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 }); // 180s

let callbackResult = null;
TimerCore.loadRecipe(recipe, (res) => {
  callbackResult = res;
});

const realNow = Date.now;
let mockTime = 5000000;
Date.now = () => mockTime;

try {
  TimerCore.start();
  // Advance 200s (20s into overtime)
  mockTime += 200000;

  let renderState = null;
  TimerCore.onRender((s) => { renderState = s; });

  // Force tick by calling private tick via setTimeout
  setTimeout(() => {
    console.log("Before finishManual:");
    console.log("  getState():", TimerCore.getState());
    console.log("  renderState.isOvertime:", renderState ? renderState.isOvertime : "unknown");

    TimerCore.finishManual();

    console.log("After finishManual:");
    console.log("  callbackResult.actualTime:", callbackResult.actualTime);
    console.log("  callbackResult.overtime:", callbackResult.overtime);

    console.log("\nVerdict:");
    if (callbackResult.overtime === false) {
      console.log("  BUG CONFIRMED: callbackResult.overtime is FALSE even though extraction finished 20s into overtime!");
    } else {
      console.log("  Overtime correctly reported as TRUE.");
    }

    TimerCore.stop();
    Date.now = realNow;
  }, 150);
} catch (e) {
  Date.now = realNow;
  console.error(e);
}
