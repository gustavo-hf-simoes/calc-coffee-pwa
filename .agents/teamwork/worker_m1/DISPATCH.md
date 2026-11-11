## 2026-11-11T00:50:38Z
You are a teamwork_worker acting as UI Shell & CSS Engineer.

## Mission
Implement Milestone 1 (M1 - UI Shell & Visual Restorations) for Calc Coffee in `c:\Users\gusta\antigravity\lively-hopper`.

## Inputs & Context
- Authoritative Request: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\ORIGINAL_REQUEST.md` (Read first!)
- Master Project Architecture & Scope: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\PROJECT.md`
- Audit Diagnostics & Blueprint: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\AUDIT_REPORT.md`
- Explorer Survey Reports:
  - `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\explorer_survey_1\handoff.md`
  - `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\explorer_survey_2\handoff.md`
- Your state folder: `c:\Users\gusta\antigravity\lively-hopper\.agents\teamwork\worker_m1\`

## Exclusive Write Ownership
You own and may ONLY edit or create these files:
- `index.html`
- `css/store.css` (new)
- `css/history.css` (new)
- `css/style.css`
- `css/cards.css`
- `css/timer.css`

DO NOT modify files outside this list.

## Mandatory Tasks
1. **Restore `index.html` (STRICT < 200 LINES LIMIT)**:
   - Must remain strictly under 200 lines! Keep markup compact and semantic.
   - **View 4 (Curadoria)**: Add `<section id="view-store" class="view-section">` with category buttons (`all`, `beans`, `gear`), coupon banner (`CALCCOFFEE10`), and `<div class="products-grid" id="products-feed"></div>`.
   - **Bottom Nav**: Add 4th navigation tab `<button class="nav-item" data-tab="store">` with SVG cart/bag icon and "Curadoria" text.
   - **View 1 (Preparo)**:
     - Restore clean inline SVG line icons and tags ("Cônico", "Brasil", "Fundo Reto", "Ondulado", "Clareza") on the 5 percolation cards (Melitta 1º, V60 2º, Koar 3º, Kalita 4º, Chemex 5º).
     - Add dynamic extraction physics banner `<div class="method-info-banner" id="method-physics-banner"><strong id="method-physics-title">Melitta:</strong> <span id="method-physics-desc">Filtro cônico com fluxo equilibrado...</span></div>`.
     - Add volume steppers `<div class="volume-steppers"><button class="stepper-btn" data-water="200">200ml</button><button class="stepper-btn" data-water="250">250ml</button><button class="stepper-btn" data-water="300">300ml</button><button class="stepper-btn" data-water="+50">+50ml</button></div>`.
     - Keep ratio selector (1:10 to 1:20), profile selector (Gourmet 1º, Clássico 2º, Frutado 3º, Floral 4º, Exótico 5º), and champion recipes selector intact.
   - **View 2 (Bancada)**:
     - Add `#btn-test-voice` ("Ouvir Demonstração ▶"), `#btn-timer-skip` ("Pular Passo ❯❯"), and `#btn-timer-reset` ("Reiniciar Preparo"). Keep existing `#btn-timer-finish` ("Concluir Extração").
   - **View 3 (Copiloto IA)**:
     - Keep the 4 tactile cards intact (Amargo, Ácido, Fraco, Xícara de Ouro) and streaming text box.
     - Add Diário de Extrações container `<div class="history-feed" id="history-list-container"></div>`.
   - **Script Imports**: Add `<script src="js/store.js"></script>`, `<script src="js/analytics.js"></script>`, `<script src="js/coach/history.js"></script>`, `<script src="js/timer/speech.js"></script>`, `<script src="js/ui/store-view.js"></script>`.

2. **Restore CSS Modularly**:
   - Create `css/store.css` (< 120 lines): Scandinavian clean styling for `.shop-categories`, `.shop-category-btn`, `.products-grid`, `.product-card`, `.product-tag`, `.product-title`, `.product-roaster`, `.product-notes`, `.product-price`, `.btn-buy`.
   - Create `css/history.css` (< 90 lines): Styles for `#history-list-container`, `.history-card`, `.history-method`, `.history-meta`, `.history-score`.
   - Update `css/style.css`: Import all css modules (`tokens.css`, `base.css`, `cards.css`, `timer.css`, `coach.css`, `nav.css`, `store.css`, `history.css`).
   - Update `css/cards.css`: Ensure `.method-icon-wrap`, `.method-tag`, `.method-info-banner`, `.volume-steppers`, `.stepper-btn` are styled. Keep strictly under 200 lines.
   - Update `css/timer.css`: Ensure `#btn-timer-reset`, `#btn-timer-skip`, `#btn-test-voice` are styled cleanly. Keep strictly under 200 lines.

3. **Mandatory Verification**:
   - Run a line count check across all modified files. Verify that EVERY file has strictly fewer than 200 lines!
   - Run `node tests/test-suite.js` to ensure no existing tests are broken.
