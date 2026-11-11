# Engineering Tasks (TASKS) — Calc Coffee (v2.4.0)
## Implementação Modular & Regras de Bancada do Eduardo Concent

---

- [ ] **FASE 1: Modularização e Expansão do Motor Matemático (`js/engine/`)**
  - [ ] Criar `js/engine/methods.js` com os 5 métodos filtrados (Melitta em 1º) (< 100 linhas).
  - [ ] Criar `js/engine/ratios.js` com escala 1:10 a 1:20 e os 5 perfis ordenados (< 70 linhas).
  - [ ] Criar `js/engine/champions.js` com parâmetros bibliográficos e cronogramas oficiais (< 95 linhas).
  - [ ] Criar `js/engine/calculator.js` com a física de extração e distribuição de água (< 120 linhas).
  - [ ] Atualizar fachada `js/engine.js` conectando os submódulos (< 50 linhas).

- [ ] **FASE 2: Modularização e Aprimoramento do Cronômetro (`js/timer/`)**
  - [ ] Criar `js/timer/audio.js` com desbloqueio e player de áudios MP3 (< 100 linhas).
  - [ ] Criar `js/timer/wakelock.js` com controle de tela ativa (< 50 linhas).
  - [ ] Criar `js/timer/core.js` com lógica de overtime piscante (+120s max) e parada manual (< 140 linhas).
  - [ ] Atualizar fachada `js/timer.js` (< 40 linhas).

- [ ] **FASE 3: Copiloto IA Sensorial com Text Streaming (`js/coach/`)**
  - [ ] Criar `js/coach/diagnostic.js` com regras de sabor e rendimento de extração (< 120 linhas).
  - [ ] Criar `js/coach/streamer.js` com animação de digitação em tempo real (< 60 linhas).
  - [ ] Atualizar fachada `js/dialin-coach.js` (< 35 linhas).

- [ ] **FASE 4: Modularização dos Estilos CSS (`css/`)**
  - [ ] Criar `css/tokens.css` com variáveis de design system (< 70 linhas).
  - [ ] Criar `css/base.css` com reset e container (< 80 linhas).
  - [ ] Criar `css/cards.css` com cards de métodos e inputs (< 120 linhas).
  - [ ] Criar `css/timer.css` com relógio gigante e animação de overtime (< 120 linhas).
  - [ ] Criar `css/coach.css` com cards táteis de sabor e box de streaming (< 110 linhas).
  - [ ] Criar `css/nav.css` com bottom nav e highlight ativo (< 60 linhas).
  - [ ] Atualizar `css/style.css` como bundle loader (< 30 linhas).

- [ ] **FASE 5: Reestruturação da UI & Shell HTML (`index.html` e `js/ui/`)**
  - [ ] Reestruturar `index.html` mantendo shell conciso (< 160 linhas).
  - [ ] Criar `js/ui/brew-view.js` com presets de torra automáticos (< 140 linhas).
  - [ ] Criar `js/ui/timer-view.js` com display de bancada e botão parar (< 130 linhas).
  - [ ] Criar `js/ui/coach-view.js` com streaming e avaliação sensorial (< 120 linhas).
  - [ ] Criar `js/ui/nav.js` com transições entre vistas (< 50 linhas).
  - [ ] Atualizar `js/app.js` como bootstrap central (< 60 linhas).

- [ ] **FASE 6: Suíte de Testes Automatizados & QA Gate (`tests/test-suite.js`)**
  - [ ] Testar ratios 1:10 a 1:20.
  - [ ] Testar ordenação Melitta -> V60 -> Koar -> Kalita -> Chemex.
  - [ ] Testar 3 receitas dos campeões com volume de água e etapas exatas.
  - [ ] Testar presets bidirecionais torra ↔ perfil.
  - [ ] Validar 100% de aprovação e teto de 200 linhas em todos os arquivos.
