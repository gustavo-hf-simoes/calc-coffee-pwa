# Technical Specification (SPEC) — Calc Coffee (v2.4.0)
## Arquitetura Modular AI-Readable (< 200 Linhas/Arquivo) & Especificação das Regras de Bancada

---

## 1. Princípios de Arquitetura & Governança (SDD)

1. **Teto Estrito de 200 Linhas por Arquivo (AI-Readable Granularity)**:
   - Nenhum arquivo (`.html`, `.css`, `.js`, `.md`) pode exceder 200 linhas.
   - O monolito anterior (`index.html` com 670 linhas, `style.css` com 1145 linhas e `app.js` com 680 linhas) é decomposto em submódulos de responsabilidade única (SRP).
2. **Deep Modules (Information Hiding - John Ousterhout)**:
   - Fachadas concisas em `js/engine.js`, `js/timer.js`, `js/dialin-coach.js` expõem interfaces simples e estáveis, ocultando os submódulos internos.
3. **Zero `var` & V8 GC Clean**:
   - Apenas `const` e `let` com escopo de bloco léxico estrito.
4. **Resiliência Offline-First & Zero Hardcoding**:
   - Cálculos e áudios operam 100% em memória local.

---

## 2. Estrutura Modular de Arquivos (< 200 Linhas)

```text
coffe-app/
├── index.html                   # Shell SPA conciso (~140 linhas)
├── css/
│   ├── style.css                # Bundle loader principal com @import (~25 linhas)
│   ├── tokens.css               # Design tokens, cores, variáveis (~60 linhas)
│   ├── base.css                 # Reset, layout container, header (~75 linhas)
│   ├── cards.css                # Presets, seletor de métodos, inputs (~110 linhas)
│   ├── timer.css                # Cronômetro, overtime, roadmap de despejos (~110 linhas)
│   ├── coach.css                # Cards sensoriais, streaming de IA (~100 linhas)
│   └── nav.css                  # Barra fixa inferior e pill ativo (~55 linhas)
├── js/
│   ├── engine/
│   │   ├── methods.js           # 5 Métodos filtrados (Melitta 1º, V60, Koar, Kalita, Chemex) (~70 linhas)
│   │   ├── ratios.js            # Escala de proporções 1:10 a 1:20 e perfis (~60 linhas)
│   │   ├── champions.js         # Tetsu 4:6, Boram Um e Léo Moço oficiais (~85 linhas)
│   │   └── calculator.js        # Física de extração e balanço de massa (~110 linhas)
│   ├── engine.js                # Fachada CoffeeEngine backward-compatible (~40 linhas)
│   ├── timer/
│   │   ├── audio.js             # Web Audio API + MP3 player + unlockAudio (~95 linhas)
│   │   ├── wakelock.js          # Screen Wake Lock API (~45 linhas)
│   │   └── core.js              # Cronômetro, contagem overtime e parada manual (~130 linhas)
│   ├── timer.js                 # Fachada BrewTimer backward-compatible (~35 linhas)
│   ├── coach/
│   │   ├── diagnostic.js        # Diagnósticos sensoriais da roda SCA (~110 linhas)
│   │   └── streamer.js          # Efeito de text streaming da IA (~50 linhas)
│   ├── dialin-coach.js          # Fachada DialInCoach (~30 linhas)
│   ├── ui/
│   │   ├── brew-view.js         # Interface de preparo e presets de torra (~130 linhas)
│   │   ├── timer-view.js        # Interface da bancada e overtime (~120 linhas)
│   │   ├── coach-view.js        # Interface sensorial e streaming (~110 linhas)
│   │   └── nav.js               # Navegação e active pill (~50 linhas)
│   └── app.js                   # Orquestrador inicializador (~50 linhas)
└── tests/
    └── test-suite.js            # Suíte de testes automatizados unitários (~160 linhas)
```

---

## 3. Especificação das Regras de Negócio (Eduardo Concent)

### 3.1 Métodos & Proporções
- **Métodos Ativos:** `MELITTA` (1º), `V60` (2º), `KOAR` (3º), `KALITA` (4º), `CHEMEX` (5º).
- **Proporções:** `1:10` a `1:20` (passos unitários).
- **Perfis:** `gourmet` (1º), `classico` (2º), `frutado` (3º), `floral` (4º), `exotico` (5º).

### 3.2 Sincronização Torra ↔ Perfil (Presets Bidirecionais)
- `roast: light` ↔ `profile: exotico` (Exótico & Anaeróbico)
- `roast: dark`  ↔ `profile: gourmet` (Gourmet Intenso)
- `roast: medium` ↔ `profile: classico` (Clássico Equilibrado)

### 3.3 Cronômetro de Bancada com Overtime
- O cronômetro **não finaliza automaticamente** ao atingir o tempo alvo da receita.
- Ultrapassando o tempo alvo, ativa classe visual `.overtime` (piscar de alerta em tom âmbar/terracota).
- Limite máximo de segurança: `+120 segundos` (+2 min) aciona auto-stop preventivo.
- Botão "Concluir Extração" encerra o timer e executa transição direta para a aba `Copiloto IA`.

### 3.4 Copiloto IA Sensorial com Text Streaming
- 4 Cards táteis de seleção de sabor:
  - 🍫 **Amargo / Seco** (Sobre-extração)
  - 🍋 **Ácido / Azedo** (Sub-extração)
  - 💧 **Fraco / Ralo** (Sub-dosagem / Desequilíbrio)
  - ⭐ **Xícara de Ouro SCA** (Equilíbrio & Doçura Máxima)
- Renderização diagnóstica com efeito streaming (`streamText(container, text, 20ms)`).

### 3.5 Receitas dos Campeões
- Card de resumo com 4 colunas:
  1. Café em Pó (g)
  2. **Quantidade de Água (ml)**
  3. Temp. Água (°C)
  4. Tempo Alvo (min)
- Parâmetros bibliográficos oficiais:
  - **Tetsu Kasuya:** 20g | 300ml | 92°C | 3:30 (5 etapas de 45s: 50, 70, 60, 60, 60ml).
  - **Boram Um:** 20g | 300ml | 93°C | 3:00 (Bloom 60ml + 3x 80ml).
  - **Léo Moço:** 18g | 250ml | 94°C | 2:30 (Bloom 50ml + 2x 100ml no Koar).
