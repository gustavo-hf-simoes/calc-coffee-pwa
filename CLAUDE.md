# Calc Coffee — Compound AI Architecture & Developer Index (CLAUDE.md)

Este documento e o indice canonico e guia operacional para **Claude Code**, **Google Antigravity** e desenvolvedores trabalhando no repositorio **Calc Coffee**.

---

## 1. Visao Geral do Sistema & Compound AI Architecture

O **Calc Coffee** e um copiloto de bancada e aplicativo de precisao sensorial para baristas e apreciadores de cafes especiais. A arquitetura de software e estruturada como um **Compound AI System** para garantir velocidade ultrarrapida, funcionamento 100% offline e rigor cientifico:

1. **Deterministic Client Engine (`js/engine/`, `js/coach/`)**:
   - Calculos matematicos puros de extracao (EY%, TDS, proporcoes 1:10 a 1:20, curvas de absorcao 2.0x).
   - Presets oficiais dos metodos de percolacao (Hario V60, Melitta, Koar, Kalita Wave, Chemex) e imersao.
   - Historico em `LocalStorage` com politica FIFO de 20 extracoes e telemetria anonima em buffer.
   - Cronometro de bancada de alta precisao com Web Audio API, Web Speech API e Screen Wake Lock API.
2. **Official LangGraph Multi-Agent Engine (`js/coach/official-langgraph-agent.mjs`)**:
   - Orquestrado com `@langchain/langgraph` oficial da LangChain e validacao de contrato com `zod`.
   - Grafo de estados com 4 nos especialistas: Telemetry Physics, Equipment RAG, Sensory Calibrator e Thermodynamic Auditor.
   - Guardrails adversariais contra sobre-extracao e sanitizacao contra prompt injection.
3. **Unified Agentic Pipeline (`.agents/`)**:
   - Especificacoes formais dos 4 agentes especialistas em formato `.agent.md` com YAML frontmatter e blocos XML.
   - Prompts de producao no padrao Medprompt em XML sem emojis.
   - Base ontologica causal cientifica (`.agents/rag/coffee-extraction-ontology.json`).
   - Historico dos 4 Gates Humanos e memoria episodica isolada (`.agents/memory/lessons.md`).

---

## 2. Isolamento de Contexto em 4 Camadas (4-Tier Context Isolation)

Para evitar vazamento de contexto entre projetos e alucinacoes de parametros, o Calc Coffee adota isolamento estrito em 4 camadas:

| Camada | Escopo & Localizacao | Finalidade & Responsabilidade |
| :--- | :--- | :--- |
| **Tier 1: Global / Host** | `~/.claude/` / `~/.gemini/` | Configuracoes globais de ambiente do desenvolvedor, MCPs e credenciais. |
| **Tier 2: Meta-Fabrica de Software** | `pc/ai-factory/` | Scaffolds transversais, taxonomia e meta-pipelines ADAS. |
| **Tier 3: Pipeline & Governanca Unificada** | `.agents/` (`agents/`, `prompts/`, `rag/`, `gates/`, `memory/`) | Agentes do projeto, prompts Medprompt, ontologia causal, gates e licoes do dominio. |
| **Tier 4: Sessao do Cliente & Telemetria** | `LocalStorage` / `IndexedDB` (Browser) | Perfil de equipamento do usuario, calibragens salvas e eventos anonimos de bancada. |

---

## 3. Estrutura do Unified Agentic Pipeline (`.agents/`)

```text
coffe-app/
├── CLAUDE.md                             # Contexto unico e indice do desenvolvedor
├── README.md                             # Documentacao do produto
├── package.json                          # Com @langchain/langgraph e zod instalados
├── capacitor.config.json                 # Configuracao Android APK
├── index.html                            # PWA Single-Page Application
├── serve.js                              # Servidor BFF local
│
├── .agents/                              # A ESTEIRA UNIFICADA DO PROJETO
│   ├── workflow-state.json               # Rastreamento dos 4 Gates Humanos (Gate 1 a 4)
│   ├── agents/                           # Especificacoes tecnicas dos 4 Agentes
│   │   ├── 01-telemetry-physics.agent.md
│   │   ├── 02-equipment-rag-retriever.agent.md
│   │   ├── 03-sensory-calibrator.agent.md
│   │   └── 04-thermodynamic-auditor.agent.md
│   ├── prompts/                          # Prompts Medprompt XML sem emojis
│   │   ├── sensory-calibrator.prompt.xml
│   │   ├── thermodynamic-auditor.prompt.xml
│   │   └── voice-synthesis-barista.prompt.xml
│   ├── rag/                              # Base ontologica de fisica e quimica do cafe
│   │   └── coffee-extraction-ontology.json
│   ├── gates/                            # Relatorios executivos dos Gates Humanos
│   │   ├── GATE_1_DIAGNOSIS_AND_CLEANUP.md
│   │   ├── GATE_2_AGENTS_PROMPTS_AND_RAG.md
│   │   ├── GATE_3_LANGGRAPH_AND_ARCHITECTURE.md
│   │   └── GATE_4_EVALS_AND_OBSERVABILITY.md
│   └── memory/                           # Memoria episodica isolada do projeto
│       └── lessons.md
│
├── js/                                   # Logica de frontend, cronometro e copiloto
│   ├── coach/
│   │   ├── official-langgraph-agent.mjs  # Grafo oficial @langchain/langgraph + zod
│   │   ├── diagnostic.js                 # Diagnostico cliente
│   │   ├── recommendations.js            # Mapeamento de receitas
│   │   ├── telemetry-cache.js            # Cache semantico e telemetria
│   │   └── history.js                    # Historico de extracoes
│   ├── engine.js                         # Calculadora pura
│   ├── timer.js                          # Cronometro de passos
│   └── dialin-coach.js                   # Fachada publica do copiloto
│
└── tests/                                # Suite de testes e evals
    ├── test-suite.js                     # Master runner (100% verde obrigatorio)
    ├── test-ai-evals.js                  # Evals de invariantes, injection e LangGraph
    ├── test-methods-ratios.js
    ├── test-champions.js
    ├── test-coach-history.js
    ├── test-timer.js
    └── test-store-analytics.js
```

---

## 4. Base Ontologica Cientifica RAG (`.agents/rag/`)

Localizacao canonica:
`.agents/rag/coffee-extraction-ontology.json`

Conteudo:
- **`metadata`**: Citacoes formais da literatura (Lockhart 1957, Gagne 2020, Hendon et al. 2016, SCA).
- **`equipmentProfiles`**: Perfis `domestic_preground`, `enthusiast_grinder`, `pro_barista` com priorizacao de variaveis acionaveis.
- **`grinderCalibrationTable`**: Mapeamento de cliques para micrometros em 6 moedores de mercado.
- **`dripperHydraulics`**: Impedancia hidraulica, vazao e risco de migracao de finos por metodo.
- **`causalDiagnosticRules`**: 12 regras de diagnostico combinatorio com mutacoes executaveis de receita.

---

## 5. Comandos de Desenvolvimento e Testes

```powershell
# Execucao da suite de testes automatizada (100% verde obrigatorio)
cd c:\Users\gusta\antigravity\coffe-app
npm test

# Execucao direta com Node.js
node tests/test-suite.js

# Inicializacao do servidor local BFF
node serve.js
# Servidor disponivel em: http://localhost:3000
```

---

## 6. Diretrizes de Engenharia de Software e Clean Code

1. **Imutabilidade e Eficiencia de Memoria V8 (Zero `var`)**:
   - `const` por padrao; `let` apenas em blocos lexicos minimos. Proibido `var`.
2. **Modularidade e SRP (Single Responsibility Principle)**:
   - Manter arquivos preferencialmente abaixo de 200 linhas de codigo.
   - Separar logica matematica de renderizacao de interface.
3. **Padrao Visual Nordico (Specialty Coffee Design System)**:
   - Paleta de cores claras acetinadas (`#f7f3ee` a `#efe7de`), espresso profundo (`#3b2a1f`) e terracota (`#c08457`).
   - Icones estritamente em SVG vetorial de linha. Proibido o uso de emojis na interface de producao.
4. **Ergonomia Hands-Free Mobile**:
   - Suporte nativo a Wake Lock API para tela ativa continua na bancada.
   - Controles de voz e audio acustico sem necessidade de toque constante.
