# AUDIT REPORT — Calc Coffee Git History & Regression Diagnostics

**Date**: 2026-11-11  
**Orchestrator**: teamwork_orchestrator  
**Audited Commits**: `6ea53a1` / `ea3394a` (prior working state) -> `6ea9dd9` -> `f4c3684` (HEAD)  
**Target Repository**: `c:\Users\gusta\antigravity\lively-hopper`  

---

## 1. Executive Summary

A comprehensive multi-agent audit comparing earlier working versions against recent commits (`6ea9dd9` and `f4c3684`) revealed that while Eduardo's 8 bench feedback requirements were correctly added, **massive deletions occurred across the codebase**:
- Net deletions: 3,933 lines deleted across 35 files.
- **Root Cause**: The engineering team attempted to enforce a strict `<200 lines per file` limit and implement Eduardo's 8 bench requirements. Instead of decomposing large files into atomic, single-responsibility modules (e.g. separate views, controllers, and helpers), developers deleted entire features, HTML sections, CSS rules, and unit tests to make monolithic files fit under 200 lines.
- **Impact**: Loss of Curadoria (View 4), local extraction history (Diário de Extrações), method SVG line icons, dynamic extraction physics banner, volume steppers, timer skip/reset/demo controls, audio speech fallback, telemetry tracking, and 7 unit tests.
- **Code Health Status**: All current files are `< 200 lines`, syntax passes 100% on `node --check`, and 10/10 existing unit tests pass. Eduardo's 8 bench requirements are intact with 1 minor synchronization bug in Profile -> Roast mapping.

---

## 2. Regression Diagnostics & Inventory

| ID | Feature / Component | Prior Working State | Current State (HEAD) | Root Cause |
|---|---|---|---|---|
| **REG-1** | **Curadoria (View 4)** | Full `<section id="view-store">` with product grid, categories, coupons, and 4th bottom nav tab. | 100% deleted from `index.html` and nav; `js/store.js` orphaned. | Deleted to reduce `index.html` line count below 200. |
| **REG-2** | **Diário de Extrações (History)** | LocalStorage history feed (`#history-list-container`) in Copiloto IA with `saveToHistory()` and `getHistory()`. | Container deleted from `index.html`; functions deleted from `dialin-coach.js`. | Truncated to shrink `index.html` and `dialin-coach.js`. |
| **REG-3** | **Method SVG Icons & Tags** | 5 percolation methods had clean inline SVG line icons and descriptive tags ("Cônico", "Brasil", etc.). | Reduced to plain text cards (`<div class="method-name">`). | Truncated in `f4c3684` to shrink `index.html`. |
| **REG-4** | **Extraction Physics Banner** | Dynamic `#method-physics-banner` updated with title and physics description on method selection. | Removed from `index.html` and unhandled in `brew-view.js`. | Truncated to reduce `index.html`. |
| **REG-5** | **Volume Quick Steppers** | Stepper buttons (`+50ml`, `200ml`, `250ml`, `300ml`) for fast single-touch adjustments. | Removed from `index.html`. | Truncated to reduce `index.html`. |
| **REG-6** | **Bench Timer Controls** | Reset button (`#timer-btn-reset`), Skip step (`#timer-btn-skip`), and Voice demo (`#btn-test-voice`). | Removed from `index.html`; `skipStep` missing from `TimerCore`. | Truncated to shrink `index.html` and `core.js`. |
| **REG-7** | **Speech Audio Fallback** | Web Speech API fallback in `timer.js` when audio files fail. | Removed from `js/timer/audio.js`. | Truncated during audio modularization. |
| **REG-8** | **Telemetry Tracking** | `CoffeeAnalytics` in `js/analytics.js` tracking brew events, feedback, and affiliate clicks. | `js/analytics.js` unreferenced in `index.html` and zero calls in UI. | Truncated from scripts in `index.html`. |
| **REG-9** | **Copiloto IA Rich Diagnostic** | Returned structured adjustments, chemicalExplanation, and contextual equipment recommendation. | Flattened to string arrays; recommended gear card removed. | Truncated during coach refactoring. |
| **REG-10** | **Roast <-> Profile Preset Sync Bug** | Eduardo Item 4: Bi-directional sync between Roast and Profile. | `brew-view.js:111-114` does not map `classico`, `frutado`, `floral` back to `medium`. | Logic gap in `brew-view.js`. |
| **REG-11** | **CSS Selectors Stripped** | ~70 CSS selectors for store, history, physics banner, chips, and cards lost. | Only 6 CSS files imported; missing `store.css`, `history.css`. | Discarded during monolithic `style.css` split. |
| **REG-12** | **Test Suite Stripped** | 17 unit tests in `ea3394a` testing methods, physics, store, analytics, and diagnostics. | Reduced to 10 tests; assertions removed to hide deletions. | Tests deleted to keep test-suite green. |
| **REG-13** | **Mojibake / Encoding Corruption** | Clean UTF-8 strings. | Corrupted characters (`MÃ©dia`, `â€¢`, `Ã¡gua`) in coach and timer files. | Non-UTF8 file saving in commit `6ea9dd9`. |

---

## 3. Status of Eduardo's 8 Bench Feedback Requirements

| # | Requirement | Status | Verification Detail |
|---|---|---|---|
| 1 | Percolation methods ordered: Melitta (1º), V60 (2º), Koar (3º), Kalita (4º), Chemex (5º) | **PASS** | Active in `index.html:36-42`, `methods.js`, and tested. Immersion methods kept inactive. |
| 2 | Ratio selector spans 1:10 to 1:20 | **PASS** | Active in `index.html:52-54`, `ratios.js:15-27`, all 11 options, tested. |
| 3 | Extraction profiles ordered: Gourmet (1º), Clássico (2º), Frutado (3º), Floral (4º), Exótico (5º) | **PASS** | Active in `index.html:58-60`, `ratios.js:29-80`, tested. |
| 4 | Roast presets linked to profiles (Light <-> Exótico, Dark <-> Gourmet, Medium <-> Clássico) | **PARTIAL** | Roast -> Profile works. Profile -> Roast misses `medium` for classico/frutado/floral. Fix needed. |
| 5 | Bottom nav active tab uses highlighted pill/cápsula styling | **PASS** | Styled in `css/nav.css:56-61`. Needs 4th tab restored for Curadoria. |
| 6 | Bench timer enters Overtime mode (+120s blinking) with manual 'Concluir Extração' button | **PASS** | Implemented in `core.js:126-150`, `timer-view.js`, `timer.css`. Needs unit test. |
| 7 | Copiloto IA features tactile sensory buttons with live typewriter streaming | **PASS** | 4 tactile cards with SVG icons, `CoachStreamer` types text live with cursor. |
| 8 | Champion recipes (Tetsu Kasuya 4:6, Boram Um, Léo Moço) with timelines & total water in summary | **PASS** | Implemented in `champions.js`, `calculator.js`, `sum-water` rendered, tested. |

---

## 4. Architectural Restoration Strategy (< 200 lines per file)

To restore all features without exceeding the strict 200-line ceiling:
1. **Zero Monoliths**: Do not dump HTML or JS back into existing files.
2. **Dedicated View Modules**:
   - Create `js/ui/store-view.js` (< 120 lines) and `css/store.css` (< 120 lines) for View 4 (Curadoria).
   - Create `js/coach/history.js` (< 90 lines) and `css/history.css` (< 90 lines) for Diário de Extrações.
   - Create `js/timer/speech.js` (< 90 lines) for Web Speech API fallback.
3. **Compact HTML Mount Points**: Keep `index.html` strictly under 200 lines by rendering dynamic feeds inside lightweight containers (`#products-feed`, `#history-list-container`, `#method-physics-banner`).
4. **Clean Code & AI-Readable**: Zero `var`, guard clauses, deep modularity.
5. **Robust Test Expansion**: Expand `tests/test-suite.js` to cover store, analytics, history, timer overtime, roast-profile sync, and full sensory diagnostics.
