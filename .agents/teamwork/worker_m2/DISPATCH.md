## 2026-11-11T01:01:25Z

You are a teamwork_worker acting as Logic & Submodule Engineer.

## Mission
Implement Milestone 2 (M2 - Logic, State & Submodule Restorations) for Calc Coffee in `c:\Users\gusta\antigravity\lively-hopper`.

## Inputs & Context
- Authoritative Request: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\ORIGINAL_REQUEST.md` (Read first!)
- Master Project Architecture & Scope: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\PROJECT.md`
- Audit Diagnostics & Blueprint: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\AUDIT_REPORT.md`
- Worker M1 Handoff: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\worker_m1\handoff.md`
- Explorer Survey Reports:
  - `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\explorer_survey_1\handoff.md`
  - `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\explorer_survey_2\handoff.md`
  - `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\explorer_survey_3\handoff.md`
- Your state folder: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\worker_m2\`

## Exclusive Write Ownership
You own and may ONLY edit or create these files:
- `js/ui/store-view.js` (new)
- `js/coach/history.js` (new)
- `js/timer/speech.js` (new)
- `js/timer/core.js`
- `js/timer/audio.js`
- `js/timer.js`
- `js/dialin-coach.js`
- `js/ui/timer-view.js`
- `js/ui/brew-view.js`
- `js/ui/coach-view.js`
- `js/ui/nav.js`
- `js/app.js`

DO NOT modify files outside this list.

## Mandatory Implementation Tasks (STRICT < 200 LINES LIMIT PER FILE)
Every modified or created file MUST have strictly fewer than 200 lines. Zero var. Use const/let and clean-code principles.

1. **`js/ui/store-view.js` (NEW, < 120 lines)**:
   - Module `StoreView`.
   - On `init()`: bind category buttons (`all`, `beans`, `gear`), render products from `CoffeeStore.getProducts(category)` into `#products-feed`.
   - Render product card with name, roaster, price, notes, coupon CALCCOFFEE10, and buy button.
   - When a product buy link is clicked, call `CoffeeAnalytics.trackAffiliateClick(product.id, product.name)`.

2. **`js/coach/history.js` (NEW, < 100 lines)**:
   - Module `CoffeeHistory`.
   - `saveToHistory(entry)`: appends entry `{ timestamp: Date.now(), method, ratio, time, feedbackKey, ey }` to localStorage key `"calc_coffee_history_v1"`, keeping newest 20.
   - `getHistory()`: returns array of saved entries.
   - `clearHistory()`: clears storage.

3. **`js/ui/coach-view.js` and `js/dialin-coach.js`**:
   - In `coach-view.js`:
     - Maintain the 4 tactile feedback cards (Amargo, Ácido, Fraco, Xícara de Ouro) and typewriter streaming.
     - On diagnosis: call `CoffeeHistory.saveToHistory(...)` and re-render history feed into `#history-list-container`.
     - Wire `#btn-clear-history` (if present) to `CoffeeHistory.clearHistory()`.
     - Reintroduce contextual gear card recommendation (`diag.recommendedGear` or equipment tip) with button to switch to Curadoria tab via `NavView.switchTab("store")`.
     - Hook `CoffeeAnalytics.trackFeedback(feedbackKey, diagnosis)`.
   - In `dialin-coach.js`: expose `CoffeeHistory` methods if needed or keep facade clean.

4. **`js/timer/speech.js` (NEW, < 90 lines)**:
   - Module `TimerSpeech`.
   - Encapsulates `window.speechSynthesis`.
   - `speak(text)`: selects Portuguese voice (pt-BR) with calm barista tone (rate 0.90, pitch 0.96).

5. **`js/timer/audio.js`**:
   - In `playStepVoice(stepIndex)` or audio playback: fallback to `TimerSpeech.speak(...)` if audio fails.
   - Add `playVoiceDemo()` to demo speech on `#btn-test-voice`.

6. **`js/timer/core.js`, `js/timer.js`, and `js/ui/timer-view.js`**:
   - In `core.js`:
     - Add `reset()`: stops interval, resets elapsed to 0, resets overtime, step 0.
     - Add `skipStep()`: advances to next step in timeline or completes if at end.
     - Keep Overtime mode (+120s blinking) and `finishManual()` intact!
   - In `timer.js`: expose `reset()` and `skipStep()` in `BrewTimer` facade.
   - In `timer-view.js`:
     - Bind `#btn-timer-reset` to `BrewTimer.reset()`.
     - Bind `#btn-timer-skip` to `BrewTimer.skipStep()`.
     - Bind `#btn-test-voice` to `TimerAudio.playVoiceDemo()`.
     - Keep `#btn-timer-finish` bound to `BrewTimer.finishManual()`.
     - Hook `CoffeeAnalytics.trackBrewStart` on start and `CoffeeAnalytics.trackBrewFinish` on finish/concluir.

7. **`js/ui/brew-view.js`**:
   - **Fix Roast <-> Profile synchronization bug (Eduardo Requirement 4)**:
     ```javascript
     if (currentState.profile === "exotico" && elRoast) elRoast.value = "light";
     else if (currentState.profile === "gourmet" && elRoast) elRoast.value = "dark";
     else if (["classico", "frutado", "floral"].includes(currentState.profile) && elRoast) elRoast.value = "medium";
     ```
   - **Dynamic Physics Banner**:
     - When a method is clicked or selected, update `#method-physics-title` and `#method-physics-desc` with the method's physical principles (from `CoffeeEngine.getMethodDefaults(method).physics` or a clean dictionary).
   - **Volume Steppers**:
     - Bind `.volume-steppers .stepper-btn`: if `data-water="+50"`, add 50ml to water; else set water to `data-water` (200, 250, 300). Trigger recalculation.

8. **`js/ui/nav.js` and `js/app.js`**:
   - In `nav.js`: support 4 tabs (`brew`, `timer`, `coach`, `store`). Respect Zero-Scroll pattern (remove `window.scrollTo`).
   - In `app.js`: initialize `NavView.init()`, `BrewView.init()`, `TimerView.init()`, `CoachView.init()`, and `StoreView.init()`.

9. **Mojibake Sanitization**:
   - Ensure all files use clean UTF-8 characters with zero encoding corruption (replace any `MÃ©dia`, `â€¢`, `Ã¡gua`, `âš ï¸ ` with clean text).

10. **Verification**:
    - Verify syntax on all JS files: `node --check <file>` passes with zero errors.
    - Run `node tests/test-suite.js` to ensure 100% green pass.
    - Verify line counts: EVERY file must be strictly < 200 lines.
