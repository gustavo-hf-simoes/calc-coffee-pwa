## 2026-11-11T01:30:19Z
You are a teamwork_worker acting as Remediation & Hardening Engineer.

## Mission
Fix the 3 defects identified by Reviewer 1 and Challenger 1 in Calc Coffee at `c:\Users\gusta\antigravity\lively-hopper`.

## Inputs & Context
- Authoritative Request: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\ORIGINAL_REQUEST.md` (Read first!)
- Reviewer 1 Report: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\reviewer_1\handoff.md`
- Challenger 1 Report: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\challenger_1\handoff.md`
- Your state folder: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\worker_remediation\`

## Exclusive Write Ownership
You own and may ONLY edit these files:
- `js/ui/brew-view.js`
- `js/timer/core.js`
- `js/engine/ratios.js`
- `tests/test-methods-ratios.js`
- `tests/test-timer.js`
- `index.html`

## Mandatory Tasks (STRICT < 200 LINES LIMIT PER FILE)
Every modified file MUST remain strictly under 200 lines. Zero var. Use const/let.

1. **Fix `js/engine/ratios.js` & `js/ui/brew-view.js`**:
   - In `js/engine/ratios.js`: Add and export canonical mapping helpers:
     ```javascript
     function getRoastForProfile(profileKey) {
       if (profileKey === "exotico") return "light";
       if (profileKey === "gourmet") return "dark";
       return "medium";
     }
     function getProfileForRoast(roastKey) {
       if (roastKey === "light") return "exotico";
       if (roastKey === "dark") return "gourmet";
       return "classico";
     }
     ```
     Export them in the return/module export.
   - In `js/ui/brew-view.js`: In `elProfile.addEventListener`, ensure `currentState.roast` is assigned:
     ```javascript
     currentState.profile = e.target.value;
     currentState.roast = (typeof CoffeeEngine !== "undefined" && CoffeeEngine.CONFIG && CoffeeEngine.CONFIG.getRoastForProfile) 
       ? CoffeeEngine.CONFIG.getRoastForProfile(currentState.profile)
       : (currentState.profile === "exotico" ? "light" : (currentState.profile === "gourmet" ? "dark" : "medium"));
     if (elRoast) elRoast.value = currentState.roast;
     updateRecipe();
     ```
     This ensures state and DOM stay 100% in sync, and temperature is correctly calculated.

2. **Fix `js/timer/core.js`**:
   - In `finishManual()` (lines 132-144):
     ```javascript
     function finishManual() {
       const finalElapsed = getElapsedSeconds();
       const wasOvertime = isOvertime;
       stop();
       AudioModule.playHumanVoice("finish.mp3", "Extração concluída com sucesso. Bom café!");
       if (typeof onFinishCallback === "function") {
         onFinishCallback({
           recipe: currentRecipe,
           actualTime: finalElapsed,
           targetTime: currentRecipe ? currentRecipe.totalTime : 180,
           overtime: wasOvertime
         });
       }
     }
     ```
     This preserves `wasOvertime` so the callback receives the true overtime state.

3. **Refactor `tests/test-methods-ratios.js`**:
   - Eliminate the inline dummy functions `mapProfileToRoast` and `mapRoastToProfile`.
   - Instead, assert directly against `CoffeeRatios.getRoastForProfile` and `CoffeeRatios.getProfileForRoast` (or `CoffeeEngine.CONFIG.getRoastForProfile` / `getProfileForRoast`).
   - Also test that `getRoastForProfile` returns "medium" for `classico`, `frutado`, and `floral`.

4. **Expand `tests/test-timer.js`**:
   - Add a unit test verifying that when `finishManual()` is called during overtime, `onFinishCallback` receives `{ overtime: true }`.

5. **Polish `index.html`**:
   - Add `<button id="btn-clear-history" class="btn-subtle" style="font-size: 11px; margin-left: 8px;">Limpar</button>` in the Diário de Extrações card header.
   - Verify `index.html` line count stays strictly < 200 lines (current is ~186 lines).

6. **Verification**:
   - Check line counts of all 6 files: MUST be < 200 lines!
   - Run `node --check` across all JS files (0 errors).
   - Run `node tests/test-suite.js` (ALL tests pass 100% green).
