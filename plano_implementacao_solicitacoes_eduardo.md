# ☕ Plano de Implementação: Solicitações de Bancada do Eduardo Concent (Calc Coffee v2.4.0)

Este documento traduz com rigor técnico as **8 solicitações de testes de bancada enviadas pelo Eduardo** (áudios de 1 a 8 e imagem do item 8.1), integrando as novas regras de negócio sem quebrar o motor matemático do aplicativo.

---

## 1. Goal Description

Implementar a bateria de refinamentos solicitada pelo especialista de barismo (Eduardo Concent), organizando o fluxo de preparo da seguinte forma:
1. Limpar e reordenar a grade de métodos de percolação (removendo métodos de infusão por enquanto).
2. Expandir a escala de proporções (1:10 a 1:20).
3. Reordenar a lista de perfis de extração (Gourmet primeiro, Exótico por último).
4. Sincronizar presets bidirecionais automáticos entre Ponto de Torra e Perfil de Extração.
5. Elevar a usabilidade (UX) da barra de menu inferior com background/pill de destaque no botão ativo.
6. Aprimorar o cronômetro de bancada: impedir encerramento abrupto no tempo previsto, adicionar contagem de tempo excedido (overtime com efeito piscante até +2 min), botão explícito de parada manual e transição para o Copiloto IA.
7. Redesenhar o Copiloto IA com cards visuais táteis e efeito de **Text Streaming** (estilo digitação em tempo real da IA).
8. Consolidar as Receitas Oficiais dos Campeões com bibliografia exata (Tetsu Kasuya, Boram Um e Léo Moço), adicionando o campo **Quantidade de Água** no resumo e linha do tempo de despejos dedicada no cronômetro.

---

## 2. User Review Required

> [!IMPORTANT]
> **Preservação do Modo Personalizado vs. Campeões:** Conforme alertado pelo Eduardo no áudio 8, as receitas dos campeões possuem dinâmicas próprias (ex: o Método 4:6 de Tetsu Kasuya divide 40% da água nos 2 primeiros despejos e 60% nos 3 seguintes com moagem grossa). O cronômetro respeitará uma linha do tempo dedicada para os campeões sem sobrescrever o algoritmo de percolação do modo personalizado.

> [!NOTE]
> **AeroPress e Prensa Francesa:** Foram retirados da tela inicial conforme solicitado (por serem infusão), mas suas definições no `js/engine.js` serão mantidas comentadas para que possam retornar em uma versão futura focada em métodos de imersão.

---

## 3. Matriz Detalhada das Solicitações (Áudios 1 a 8.1)

| Item | Solicitação do Eduardo | Arquivos Impactados | O que será feito |
| :---: | :--- | :--- | :--- |
| **1** | Remover AeroPress e Prensa; Reordenar: Melitta, V60, Koar, Kalita, Chemex | `index.html`, `js/engine.js`, `js/app.js` | Comentar AeroPress e Prensa. Reordenar o grid com Melitta em 1º lugar. |
| **2** | Expandir proporções (Ratio) de 1:10 até 1:20 | `index.html`, `js/engine.js` | Adicionar opções 1:10, 1:11, 1:19 e 1:20 no select e no motor matemático. |
| **3** | Reordenar Perfil de Extração: 1º Gourmet, 2º Clássico, 3º Frutado, 4º Floral, 5º Exótico | `index.html`, `js/engine.js` | Reordenar as `<option>` do select de perfil de extração. |
| **4** | Preset automático Torra ↔ Perfil: Clara = Exótico, Escura = Gourmet, Média = Clássico/Floral/Frutado | `js/app.js` | Adicionar listener em `select-roast`: ao mudar a torra, atualiza automaticamente o perfil correspondente (e vice-versa). |
| **5** | Destaque com background no botão ativo da barra inferior (UX) | `css/style.css` | Adicionar estilo de pill/cápsula com background suave (`var(--coffee-terracotta-soft)` ou `var(--bg-subtle)`) no `.nav-item.active`. |
| **6** | Cronômetro: Não parar sozinho, piscar em overtime (+2 min máx), botão de parada manual | `js/timer.js`, `index.html`, `css/style.css` | Não chamar `finish()` automático ao atingir o tempo alvo. Entrar em estado `overtime` (piscando em tom âmbar/vermelho suave). Parar apenas ao clicar em "Parar Extração" ou após 120s extras. |
| **7** | Copiloto IA: Mais intuitivo e visual, com efeito de Text Streaming | `index.html`, `js/app.js`, `css/style.css` | Criar seletor tátil de sabor em 4 cards com ícones/cores e implementar função `streamText()` com digitação fluida a 25ms por caractere. |
| **8** | Receitas Oficiais dos Campeões: cronômetro dedicado | `js/engine.js`, `js/timer.js`, `js/app.js` | Criar rotina no `engine.js` que gera os steps exatos dos campeões para o cronômetro executar. |
| **8.1** | Incluir Quantidade de Água no card e calibrar parâmetros bibliográficos | `index.html`, `js/app.js`, `js/engine.js` | Adicionar coluna `Quantidade de Água` no grid do card resumo e calibrar: Tetsu (20g/300ml/92°C/3:30), Boram (20g/300ml/93°C/3:00), Léo Moço (18g/250ml/94°C/2:30). |

---

## 4. Proposed Changes

### 4.1 Frontend & Estrutura (`index.html`)

#### [MODIFY] [index.html](file:///c:/Users/gusta/antigravity/lively-hopper/index.html)
- **Item 1:** Reordenar os cards de métodos:
  ```html
  <!-- Ordem: Melitta (1º), V60 (2º), Koar (3º), Kalita (4º), Chemex (5º) -->
  <!-- AeroPress e Prensa comentados -->
  ```
- **Item 2:** Atualizar `select-ratio` com opções de `1:10` a `1:20`.
- **Item 3:** Atualizar `select-profile` com a sequência: Gourmet, Clássico, Frutado, Floral, Exótico.
- **Item 8.1:** No card de resumo (`summary-grid`), transformar de 3 para 4 colunas incluindo:
  ```html
  <div class="summary-item">
    <div class="summary-label">Água Total</div>
    <div class="summary-value" id="sum-water">300</div>
    <div class="summary-unit">ml</div>
  </div>
  ```
- **Item 6:** No menu Bancada, adicionar o botão "Parar / Concluir Extração" e suporte a badge de Overtime.
- **Item 7:** No Copiloto IA, substituir seletor por grid de 4 cards sensoriais intuitivos e container de resposta com cursor de digitação streaming.

---

### 4.2 Estilos Visuais (`css/style.css`)

#### [MODIFY] [css/style.css](file:///c:/Users/gusta/antigravity/lively-hopper/css/style.css)
- **Item 5:** Adicionar background destacado no item ativo da barra de navegação:
  ```css
  .nav-item.active {
    background: var(--coffee-terracotta-soft);
    border-radius: var(--radius-md);
    color: var(--coffee-dark);
  }
  ```
- **Item 6:** Estilos de overtime com animação de pulso/piscar:
  ```css
  .timer-clock.overtime {
    color: #c0392b;
    animation: pulse-overtime 1s infinite alternate;
  }
  ```
- **Item 7:** Estilos dos cards sensoriais do Copiloto IA e cursor de streaming.

---

### 4.3 Motor Matemático (`js/engine.js`)

#### [MODIFY] [js/engine.js](file:///c:/Users/gusta/antigravity/lively-hopper/js/engine.js)
- Adicionar ratios `1:10`, `1:11`, `1:19` e `1:20`.
- Calibrar as receitas dos campeões com base na bibliografia pública:
  - **Tetsu Kasuya:** 20g pó, 300ml água, 92°C, 3:30 min. Despejos em intervalos de 45s:
    - 0:00 → 50ml (Acidez/Doçura)
    - 0:45 → 70ml (120ml total)
    - 1:30 → 60ml (180ml total)
    - 2:15 → 60ml (240ml total)
    - 3:00 → 60ml (300ml total)
    - 3:30 → Encerramento / Drenagem completa
  - **Boram Um:** 20g pó, 300ml água, 93°C, 3:00 min. 4 etapas:
    - 0:00 → 60ml (Bloom 40s)
    - 0:40 → 80ml (140ml total)
    - 1:20 → 80ml (220ml total)
    - 2:00 → 80ml (300ml total)
    - 3:00 → Drenagem completa
  - **Léo Moço (Koar):** 18g pó, 250ml água, 94°C, 2:30 min. 3 pulsos:
    - 0:00 → 50ml (Bloom 30s)
    - 0:30 → 100ml (150ml total)
    - 1:15 → 100ml (250ml total)
    - 2:30 → Drenagem completa

---

### 4.4 Cronômetro & Bancada (`js/timer.js`)

#### [MODIFY] [js/timer.js](file:///c:/Users/gusta/antigravity/lively-hopper/js/timer.js)
- Implementar flag `isOvertime` quando `elapsed >= totalRecipeTime`.
- Não disparar `finish()` automático no último segundo; manter o cronômetro rodando e piscando.
- Limite de segurança de `MAX_OVERTIME = 120` segundos (2 minutos).
- Fornecer método explícito `BrewTimer.finishManual()` acionado pelo botão "Parar Extração".

---

### 4.5 Controlador da Aplicação (`js/app.js`)

#### [MODIFY] [js/app.js](file:///c:/Users/gusta/antigravity/lively-hopper/js/app.js)
- Vincular eventos de preset entre `select-roast` e `select-profile`.
- Implementar `streamText(element, text, speed)` para as respostas do Copiloto IA.
- Conectar o botão "Parar Extração" da bancada com transição direta para a aba "Copiloto IA".

---

## 5. Verification Plan

### Testes Automatizados
```powershell
node --check js/engine.js
node --check js/timer.js
node --check js/app.js
node tests/test-suite.js
```
A suíte em `tests/test-suite.js` será atualizada para validar:
1. Ratios expandidos (1:10 a 1:20).
2. Presets dos 5 métodos filtrados e ausência temporária de AeroPress/Prensa.
3. Steps e intervalos exatos das 3 receitas dos campeões com a quantidade de água correta.
4. Presets bidirecionais de torra clara/escura.

### Validação Manual
1. Abrir `index.html` e conferir a nova ordem dos métodos começando por Melitta.
2. Alterar o ponto da torra para "Clara" e verificar se o perfil muda para "Exótico".
3. Clicar em "Receitas dos Campeões", selecionar Tetsu Kasuya e checar se o card mostra **Café: 20.0g | Água: 300ml | Temp: 92°C | Tempo: 3:30**.
4. Iniciar a extração na bancada, deixar atingir o tempo alvo e verificar se o cronômetro continua rodando e piscando sem fechar sozinho.
5. Clicar em "Parar Extração" e verificar a transição suave para o Copiloto IA com efeito de digitação streaming.
