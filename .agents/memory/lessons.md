# Calc Coffee — Memoria Episodica & Aprendizados do Dominio (`lessons.md`)

Este arquivo consolida o historico cumulativo de aprendizados tecnicos, calibracoes de bancada e invariantes de engenharia do Calc Coffee (Tier 3 de isolamento de contexto).

---

## 1. Licoes de Fisica da Percolacao & Metodos

* **Melitta 102 e o orificio restritor (Gagne 2020)**:
  - O filtro Melitta tradicional de furo unico atua como estrangulador hidraulico fixo.
  - Agitacoes violentas ou redemoinhos descolam finos de moagem (&lt;100 um), que decantam na fenda inferior e vedam o fluxo, causando sobre-extracao adstringente.
  - *Intervencao validada*: Despejos suaves no centro sem agredir as paredes de papel.

* **Cafe de mercado pre-moido (`domestic_preground`)**:
  - Usuarios com cafe pre-moido a vacuo nao possuem moedor regulavel.
  - Sugerir ajuste de cliques provoca frustracao e quebra de usabilidade.
  - *Intervencoes eficazes*:
    1. Arrefecimento pos-fervura da chaleira (esperar 40 a 50 segundos apos a fervura para atingir 90-92C).
    2. Fracionamento em menor numero de despejos (reduz turbulencia mecânica).
    3. Retirada antecipada do suporte (bypass fisico 15 a 20s antes do gotejamento amargo final).

* **Hario V60 e o bypass pelas ranhuras espirais**:
  - Nervuras helicoidais do V60 permitem escape lateral. O fluxo e governado quase exclusivamente pela cama de cafe (Lei de Darcy). Despejos circulares lentos mantem a cama plana e uniforme.

---

## 2. Licoes de Ergonomia Mobile & Audio

* **Wake Lock API & Visibilidade**:
  - Telas de smartphone bloqueiam rapidamente durante o preparo de 3 minutos. O modulo `js/timer/wakelock.js` deve requisitar a trava de tela ao iniciar o cronometro e restaura-la se o app retornar do segundo plano via evento `visibilitychange`.

* **Zero-Scroll Pattern**:
  - Em visores mobile (360 a 412px), rolagem involuntaria desconcentra o barista que manuseia agua quente. Toda a telemetria do passo ativo deve permanecer estavel sem rolagem na viewport principal.

* **Sintese de Voz Acolhedora**:
  - A narracao por audio deve evitar termos academicos intimidadores (como "TDS de 1.38%" ou "Lei de Darcy"). Termos amigaveis como "agua mais fresca", "despejo no centro" e "dois cliques mais grosso" proporcionam maior clareza operacional.

---

## 3. Invariantes do Copiloto IA & LangGraph

* **Barreira Termodinamica Adversarial**:
  - Qualquer queixa de `bitter` (amargo) ou extracao com EY &gt; 21.0% bloqueia terminantemente recomendacoes de moer mais fino ou esquentar mais a agua.
  - A orquestracao via `@langchain/langgraph` e validacao com `zod` garante que o payload de resposta sempre contenha mutacoes de receita estruturadas e sanitizadas.
