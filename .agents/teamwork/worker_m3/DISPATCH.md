## 2026-11-11T01:11:57Z
You are a teamwork_worker acting as QA & Test Automation Engineer.

## Mission
Implement Milestone 3 (M3 - Test Suite Expansion & Quality Verification) for Calc Coffee in `c:\Users\gusta\antigravity\lively-hopper`.

## Inputs & Context
- Authoritative Request: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\ORIGINAL_REQUEST.md` (Read first!)
- Master Project Architecture & Scope: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\PROJECT.md`
- Audit Diagnostics & Blueprint: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\AUDIT_REPORT.md`
- Worker M1 Handoff: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\worker_m1\handoff.md`
- Worker M2 Handoff: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\worker_m2\handoff.md`
- Your state folder: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\worker_m3\`

## Exclusive Write Ownership
You own and may ONLY edit or create files in:
- `tests/test-suite.js`
- (Optionally, if keeping under 200 lines requires modularizing tests, you may create additional focused test files in `tests/`, e.g. `tests/test-bench-restorations.js` and run them all in `node tests/test-suite.js` or via a runner).

DO NOT modify implementation files in `js/`, `css/`, or `index.html`.

## Mandatory Implementation Tasks (STRICT < 200 LINES LIMIT PER FILE)
Every modified or created test file MUST have strictly fewer than 200 lines. Zero var. Use const/let.

1. **Expand Test Suite Coverage**:
   Ensure automated tests cover 100% of the following requirements:
   - **Percolation Methods**: Melitta (1º), V60 (2º), Koar (3º), Kalita (4º), Chemex (5º) in exact order and active.
   - **Ratio Scale**: Full 1:10 to 1:20 scale (all 11 ratios mapped to numbers).
   - **Profiles & Bidirectional Roast Presets**:
     - Order: Gourmet (1º), Clássico (2º), Frutado (3º), Floral (4º), Exótico (5º).
     - Preset mapping: Light <-> Exótico, Dark <-> Gourmet, Medium <-> Clássico/Frutado/Floral.
   - **Balanço de Massa & Champions**:
     - Tetsu Kasuya 4:6 (20g coffee, 300ml water, 92°C, 5 pour steps).
     - Boram Um (20g coffee, 300ml water, 93°C, 4 pour steps).
     - Léo Moço Koar (18g coffee, 250ml water, 94°C, 3 pour steps).
     - Total water (ml) metric.
   - **Copiloto IA Sensorial**:
     - Over-extraction for `bitter` (amargo/seco).
     - Under-extraction for `sour` (ácido/azedo).
     - Under-developed for `weak` (fraco/chafé).
     - Golden Cup SCA for `balanced` (equilibrado/doce).
     - Extraction Yield (EY) estimation.
   - **Extraction History (`CoffeeHistory`)**:
     - `CoffeeHistory.saveToHistory(...)`, `CoffeeHistory.getHistory()`, `CoffeeHistory.clearHistory()`.
     - FIFO capping at 20 entries.
   - **Bench Timer (`TimerCore` / `BrewTimer`)**:
     - Step building (correct step counts and times for methods and champions).
     - Overtime transition (`isOvertime = true` at target time without auto-stopping).
     - Manual finish (`finishManual()`).
     - Reset (`reset()`).
     - Skip step (`skipStep()`).
   - **Curadoria (`CoffeeStore`)**:
     - `CoffeeStore.getProducts("all")`, `CoffeeStore.getProducts("beans")`, `CoffeeStore.getProducts("gear")`.
     - Coupon `CALCCOFFEE10` validation.
   - **Telemetry & Analytics (`CoffeeAnalytics`)**:
     - `CoffeeAnalytics.trackBrewStart`, `CoffeeAnalytics.trackBrewFinish`, `CoffeeAnalytics.trackFeedback`, `CoffeeAnalytics.trackAffiliateClick`.
     - Events buffered locally in localStorage/memory.

2. **Run and Validate**:
   - Run `node --check` across all JS files.
   - Run `node tests/test-suite.js` and verify that ALL assertions pass 100% green with exit code 0.
   - Verify line counts across the entire repository to ensure ZERO files have >= 200 lines.
