# UI & Feature Inventory Audit Report — Calc Coffee

**Date**: 2026-11-11  
**Agent**: teamwork_explorer (`explorer_survey_2` — UI & Feature Auditor)  
**Parent Orchestrator ID**: `f1b352c6-fa5b-4a19-8651-d60bdb2c7b24`  
**Working Directory**: `c:\Users\gusta\antigravity\lively-hopper`  
**Reference Commits**: Prior working state `6ea53a1` / `ea3394a` vs regression commits `6ea9dd9` and `f4c3684`

---

## 1. Observation

### 1.1 Git History & Truncation Diffs
- In commit `6ea9dd9`:
  ```text
  commit 6ea9dd9b30f80914277a3b52f5f76e99a0d8aa77
  Author: gustavo-hf-simoes
  feat(bancada): implementar solicitacoes do Eduardo e modularizar arquitetura abaixo de 200 linhas
  index.html  | 718 +++++++++++--------------------------------------------------
  css/style.css | 1156 +-----------------------------------------------------------
  1 file changed, 126 insertions(+), 592 deletions(-)
  ```
- In commit `f4c3684`:
  ```text
  commit f4c3684c17fccad207f1059d9f719906883dfa36
  chore: enforce strict <200 line limit on index.html and js/timer/core.js, clean SVG icons
  index.html | 29 +++++++----------------------
  1 file changed, 7 insertions(+), 22 deletions(-)
  ```
- Prior working state `6ea53a1:index.html` contained **607 lines** with all 4 views (`view-brew`, `view-timer`, `view-coach`, `view-store`), full SVG method icons, volume steppers, extraction physics banner, timer reset/skip controls, audio test button, and extraction history feed.
- Current state `index.html` has **192 lines** (`Get-Content index.html | Measure-Object -Line` = 192).

---

### 1.2 View 4 (`Curadoria` / Shopping & Affiliates) is Completely Missing
1. **Missing View Section in `index.html`**:
   - In `6ea53a1:index.html` lines 590–630:
     ```html
     <section id="view-store" class="view-section">
       <div class="card" style="border-left: 4px solid var(--coffee-dark);">
         <div style="...">Curadoria Especial</div>
         <h2>Cafés Especiais & Equipamentos de Barismo</h2>
         <p>... Cupom exclusivo de 10% de desconto: <strong>CALCCOFFEE10</strong>.</p>
       </div>
       <div class="shop-categories">
         <button class="shop-category-btn active" data-category="all">Todos</button>
         <button class="shop-category-btn" data-category="beans">Grãos Especiais 85+ SCA</button>
         <button class="shop-category-btn" data-category="gear">Moedores & Acessórios</button>
       </div>
       <div class="products-grid" id="products-feed"></div>
     </section>
     ```
   - In current `index.html`: `<section id="view-store">` is **100% absent**. Lines 25–157 contain only `view-brew`, `view-timer`, and `view-coach`.
2. **Missing Bottom Nav Button in `index.html`**:
   - In current `index.html` lines 159–172:
     ```html
     <nav class="bottom-nav">
       <button class="nav-item active" data-tab="brew">...</button>
       <button class="nav-item" data-tab="timer">...</button>
       <button class="nav-item" data-tab="coach">...</button>
     </nav>
     ```
     The 4th button `<button class="nav-item" data-tab="store">` with label "Curadoria" was deleted.
3. **Missing Scripts in `index.html`**:
   - `js/store.js` exists in the filesystem (`c:\Users\gusta\antigravity\lively-hopper\js\store.js`, 153 lines, containing 8 verified specialty beans & gear items), but is **nowhere imported in `index.html`**.
   - `js/analytics.js` (53 lines, tracking `affiliate_clicked`, `brew_started`, etc.) is **nowhere imported in `index.html`**.
4. **Missing CSS in `css/`**:
   - `css/style.css` lines 6–11 only imports `tokens.css`, `base.css`, `cards.css`, `timer.css`, `coach.css`, and `nav.css`.
   - All store styles (`.shop-categories`, `.shop-category-btn`, `.products-grid`, `.product-card`, `.product-tag`, `.product-title`, `.product-roaster`, `.product-notes`, `.product-footer`, `.product-price`, `.btn-buy`) were deleted during the file split.
5. **Live Chrome Snapshot Verification**:
   - Chrome DevTools MCP snapshot on `http://localhost:3000/` confirmed navigation only renders 3 buttons (`Preparo`, `Bancada`, `Copiloto IA`). There is no Curadoria button.

---

### 1.3 View 1 (`Preparo`) Regressions & Degraded Elements
1. **Method Cards Stripped of Line SVG Icons & Tags**:
   - In `6ea53a1:index.html` lines 145–220:
     Each method had an SVG line icon inside `.method-icon-wrap`, a `.method-name`, and a `.method-tag` (e.g., "Cônico", "Brasil", "Fundo Reto", "Ondulado", "Clareza").
   - In current `index.html` lines 37–41:
     ```html
     <div class="method-card active" data-method="MELITTA"><div class="method-name">Melitta</div></div>
     <div class="method-card" data-method="V60"><div class="method-name">Hario V60</div></div>
     <div class="method-card" data-method="KOAR"><div class="method-name">Koar</div></div>
     <div class="method-card" data-method="KALITA"><div class="method-name">Kalita Wave</div></div>
     <div class="method-card" data-method="CHEMEX"><div class="method-name">Chemex</div></div>
     ```
     All SVGs and tags were removed, directly violating GEMINI.md Rule 3 ("ícones vetoriais SVG de linha") and the Clean Scandinavian Design System.
2. **Extraction Physics Dynamic Banner Missing**:
   - In `6ea53a1:index.html` lines 225–229:
     ```html
     <div class="method-info-banner" id="method-physics-banner">
       <strong id="method-physics-title">Hario V60:</strong>
       <span id="method-physics-desc">Filtro cônico com ranhuras espirais a 60° e orifício largo...</span>
     </div>
     ```
   - In current `index.html`: completely missing.
   - In `js/ui/brew-view.js`: lines 63–80 do not update or reference `method-physics-title` or `method-physics-desc`. GEMINI.md Rule 3 mandates: *"Clicar em um método deve atualizar automaticamente os valores de volume, proporção, moagem recomendada e o banner explicativo de física de extração."*
3. **Volume Quick Steppers Missing**:
   - In `6ea53a1:index.html` lines 245–252:
     ```html
     <div class="volume-steppers">
       <button class="stepper-btn" data-water="200">200ml (1 xícara)</button>
       <button class="stepper-btn" data-water="250">250ml</button>
       <button class="stepper-btn" data-water="300">300ml (Caneca)</button>
       <button class="stepper-btn" data-water="+50">+50ml</button>
     </div>
     ```
   - In current `index.html`: missing. Degrades mobile ergonomics for baristas with wet hands.
4. **Grind & Freshness Indicators Missing**:
   - Moagem chips (`chips-grind`) and freshness chips (`chips-freshness`) were deleted.
5. **Summary Card Bloom & Pours Metrics Missing**:
   - In `6ea53a1:index.html`, summary showed: `sum-bloom` ("Pré-infusão: 60ml (35s)") and `sum-pours` ("Etapas: 3 despejos"). Current summary only has 4 tiles (coffee, water, temp, time).

---

### 1.4 View 2 (`Bancada` / Timer) Regressions
1. **Audio Test Demo Button Missing**:
   - `6ea53a1:index.html` line 440: `<button id="btn-test-voice" type="button" class="btn-subtle">Ouvir Demonstração ▶</button>`.
   - In current `index.html`: absent. Baristas cannot preview audio speech before starting.
2. **Skip Step Button Missing**:
   - `6ea53a1:index.html` line 455: `<button id="timer-btn-skip" class="btn-timer-sub"><span>Pular Passo ❯❯</span></button>`.
   - In current `index.html` lines 123–128: only `btn-timer-play`, `btn-timer-pause`, and `btn-timer-finish` exist.
   - In `js/timer/core.js` and `js/timer.js`: `skipToNextStep()` exists in `js/timer.js` legacy facade, but `js/timer/core.js` does NOT export a skip step function, and `timer-view.js` does not bind it.
3. **Reset Brew Button Missing**:
   - `6ea53a1:index.html` line 460: `<button id="timer-btn-reset" class="btn-secondary">Reiniciar Preparo</button>`.
   - In current `index.html`: absent. If the user begins extraction prematurely or makes an error, there is no UI control to reset back to 00:00 without reloading the browser.

---

### 1.5 View 3 (`Copiloto IA` / Dial-in Coach) Regressions
1. **Extraction History / Diário de Extrações Missing**:
   - In `6ea53a1:index.html` lines 565–585:
     ```html
     <div class="card" style="margin-top: 16px;">
       <div class="card-title">Diário de Extrações</div>
       <div class="card-subtitle">Registrado localmente no dispositivo</div>
       <div class="history-feed" id="history-list-container"></div>
     </div>
     ```
   - In current `index.html`: completely absent.
   - In `js/coach/diagnostic.js` and `js/dialin-coach.js`: `saveToHistory`, `getHistory`, and local storage persistence were removed during refactoring, violating GEMINI.md Section 3.4 (*"Persistência de dados das receitas e histórico em LocalStorage / IndexedDB no dispositivo do usuário"*).
2. **Contextual Gear Recommendation Missing**:
   - In `6ea53a1:js/app.js` lines 545–555:
     ```html
     <div class="context-gear-box">
       <div class="gear-info"><h4>${diag.recommendedGear.name}</h4><p>${diag.recommendedGear.desc}</p></div>
       <button class="btn-gear-view" onclick="CalcApp.openStoreCategory('${diag.recommendedGear.category}')">
         ${diag.recommendedGear.actionLabel}
       </button>
     </div>
     ```
   - In current `js/ui/coach-view.js`: `evaluate()` only prints adjustments and barista tip; the monetization gear card with switch to Curadoria was removed.

---

### 1.6 Bottom Navigation Active Pill Styling
- In `css/nav.css` lines 56–66:
  ```css
  .nav-item.active {
    color: var(--coffee-dark);
    background: var(--coffee-terracotta-soft);
    box-shadow: inset 0 0 0 1px rgba(192, 132, 87, 0.25);
  }
  ```
- **Finding**: The active pill highlight style is working as requested by Eduardo (Audio 5), BUT the navigation bar is incomplete because it only has 3 tabs instead of the 4 required tabs (`Preparo`, `Bancada`, `Copiloto IA`, `Curadoria`).

---

### 1.7 Current Code Line Counts
`Get-ChildItem -Path js, css -Recurse -File`:
- `js/timer/core.js`: 176 lines
- `css/cards.css`: 164 lines
- `js/ui/brew-view.js`: 161 lines
- `js/store.js`: 149 lines
- `css/timer.css`: 141 lines
- `js/ui/timer-view.js`: 110 lines
- `index.html`: 192 lines
- All other modules: 24 to 125 lines.
**Finding**: All files are strictly `< 200 lines`. Any restoration MUST maintain this strict limit.

---

## 2. Logic Chain

1. **Step 1 (Root Cause Identification)**: In commit `6ea9dd9`, a blanket rule was applied to force all files under 200 lines. Because `index.html` was originally 607 lines, the developer deleted 592 lines from `index.html` and deleted corresponding CSS from `css/style.css` rather than adopting component-mounted dynamic rendering.
2. **Step 2 (Feature Severance)**: Because `view-store` was removed from `index.html`, `js/store.js` became orphaned. The Curadoria bottom nav tab was dropped to keep HTML small. Similarly, history (`#history-list-container`), physics banner (`#method-physics-banner`), steppers, reset button, and audio demo were deleted to shrink line count.
3. **Step 3 (Eduardo's Bench Requirements vs Regressions)**:
   - Eduardo asked for:
     1. Percolation order: Melitta (1º), V60 (2º), Koar (3º), Kalita (4º), Chemex (5º). (AeroPress and Prensa commented out from main grid).
     2. Ratio 1:10 to 1:20.
     3. Extraction profiles: Gourmet, Clássico, Frutado, Floral, Exótico.
     4. Bi-directional presets Torra <-> Perfil.
     5. Bottom nav active tab pill styling.
     6. Overtime mode (blinking up to +120s) with manual completion button.
     7. Tactile sensory cards with typewriter streaming.
     8. Champion recipes with dedicated timelines.
     8.1. Total water (ml) in summary card.
   - All 8 of Eduardo's requirements are implemented, but they were implemented at the expense of previously functioning features (Curadoria, Physics banner, Reset button, History feed, SVG icons).
4. **Step 4 (Resolution Architecture)**:
   - To restore all features without violating the `< 200 lines per file` rule:
     - `index.html` remains a clean, compact shell (185–195 lines) containing view mount points.
     - View 4 (`Curadoria`) is managed by a new dedicated module `js/ui/store-view.js` (< 120 lines) and `css/store.css` (< 120 lines).
     - View 3 history is managed by `js/coach/history.js` (< 90 lines) and mounted by `js/ui/coach-view.js`.
     - View 1 physics banner and steppers are managed by `js/ui/brew-view.js`.
     - View 2 reset, skip, and voice demo are wired in `js/ui/timer-view.js` and `js/timer/core.js`.

---

## 3. Caveats

1. **AeroPress and French Press**: Per Eduardo's explicit request in Audio 1 and `plano_implementacao_solicitacoes_eduardo.md`, immersion methods (AeroPress and Prensa Francesa) are to remain commented out/deferred to a future immersion update, keeping only the 5 percolation methods active (Melitta, V60, Koar, Kalita, Chemex).
2. **Channeling / Desequilibrado Card**: In earlier versions, there were 5 feedback cards including "Desequilibrado / Canalização". Eduardo's requirement 7 specified 4 tactile cards (`Amargo`, `Ácido`, `Fraco`, `Xícara de Ouro`). This 4-card layout is correct and aligned with Eduardo's bench specifications.

---

## 4. Conclusion

The current application has all 8 bench requirements from Eduardo functioning, but suffers from significant regressions caused by aggressive line truncation:
1. **View 4 (`Curadoria`) is 100% missing** (HTML section, nav pill, CSS, and `js/store.js` integration).
2. **View 1 is degraded**: Missing line SVG icons on methods, missing dynamic extraction physics banner, missing quick volume steppers (+50, 200, 250, 300ml), and missing bloom/pours indicators.
3. **View 2 is missing essential bench controls**: Timer reset button, step skip button, and audio voice test button.
4. **View 3 is missing local persistence**: Diário de Extrações (`history-list-container`) and local storage history functions are gone.
5. **Dead code**: `js/store.js` and `js/analytics.js` are completely disconnected.

All items can be restored cleanly while strictly maintaining `< 200 lines per file` across all HTML, JS, and CSS files.

---

## 5. Restoration Blueprint & Verification Method

### 5.1 Concrete Restoration Plan

| Component | Target File | Exact Restoration Actions |
|---|---|---|
| **View 4 (Curadoria)** | `index.html`, `js/ui/store-view.js`, `css/store.css`, `css/style.css` | 1. Add `<section id="view-store" class="view-section">` with `#products-feed` and categories.<br>2. Add 4th `<button class="nav-item" data-tab="store">` in `<nav class="bottom-nav">`.<br>3. Create `js/ui/store-view.js` to render products and handle category filtering.<br>4. Create `css/store.css` and import in `css/style.css`.<br>5. Include `<script src="js/store.js">` and `<script src="js/ui/store-view.js">` in `index.html`. |
| **Extraction Physics Banner** | `index.html`, `js/ui/brew-view.js`, `css/cards.css` | 1. Add `<div class="method-info-banner" id="method-physics-banner"><strong id="method-physics-title">Melitta:</strong> <span id="method-physics-desc">Filtro cônico com fluxo equilibrado...</span></div>`.<br>2. Update `brew-view.js` to dynamically set title and description from `CoffeeEngine.getMethodDefaults(method)`. |
| **Method SVGs & Volume Steppers** | `index.html`, `js/ui/brew-view.js` | 1. Re-add clean inline SVG line icons and tags to Melitta, V60, Koar, Kalita, Chemex.<br>2. Add `.volume-steppers` (`+50ml`, `200ml`, `250ml`, `300ml`) and bind click events in `brew-view.js`. |
| **Timer Controls (Reset, Skip, Demo)** | `index.html`, `js/ui/timer-view.js`, `js/timer/core.js` | 1. Add `#btn-timer-reset` ("Reiniciar Preparo") and bind to `BrewTimer.stop()`.<br>2. Add `#btn-timer-skip` ("Pular Passo ❯❯") and expose `skipStep()` in `TimerCore`.<br>3. Add `#btn-test-voice` ("Ouvir Demonstração ▶") and bind to `TimerAudio.playHumanVoice("bloom.mp3")`. |
| **Extraction Diary & Local Persistence** | `index.html`, `js/ui/coach-view.js`, `js/coach/diagnostic.js` | 1. Add `<div id="history-list-container" class="history-feed"></div>` in View 3.<br>2. Reintroduce `saveToHistory` and `getHistory` using `localStorage` in coach module.<br>3. Render past extractions automatically upon diagnosis. |
| **Affiliate Gear Linkage** | `js/ui/coach-view.js` | Re-add contextual gear card in AI diagnosis linking directly to Curadoria tab (`NavView.switchTab("store")`). |
| **Analytics Integration** | `index.html`, `js/app.js` | Include `<script src="js/analytics.js">` and hook `trackBrewStart`, `trackBrewFinish`, `trackFeedback`, and `trackAffiliateClick`. |
| **Unit Test Coverage** | `tests/test-suite.js` | Re-add tests for `CoffeeStore.getProducts` (all, beans, gear) and telemetry buffer. |

### 5.2 Independent Verification Method
Run the following commands in the workspace root:
1. **Syntax Check**:
   ```powershell
   Get-ChildItem -Path js -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
   ```
   *Expected result*: Zero errors.
2. **Automated Unit Tests**:
   ```powershell
   node tests/test-suite.js
   ```
   *Expected result*: 100% green tests covering Methods, Ratios, Balanço de Massa, Champions, Copiloto IA, and Curadoria.
3. **Line Count Guardrail Verification**:
   ```powershell
   Get-ChildItem -Path index.html, js, css -Recurse -File | ForEach-Object {
     [PSCustomObject]@{
       File = $_.FullName.Replace((Get-Location).Path + "\", "")
       Lines = (Get-Content $_.FullName | Measure-Object -Line).Lines
     }
   } | Where-Object { $_.Lines -ge 200 }
   ```
   *Expected result*: Empty list (zero files with >= 200 lines).
4. **Live Browser Verification (Chrome DevTools MCP)**:
   - Navigate to `http://localhost:3000/`.
   - Verify bottom nav displays 4 buttons (`Preparo`, `Bancada`, `Copiloto IA`, `Curadoria`).
   - Click `Curadoria` and verify products render.
   - Click `Preparo`, change method to `Koar`, verify `#method-physics-banner` updates dynamically.
   - Click `Bancada`, start timer, verify `Reiniciar` and `Pular Passo` buttons function.
   - In `Copiloto IA`, verify past extractions appear in `Diário de Extrações`.
