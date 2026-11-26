# Gate 2: Especificacao de Agentes, Blueprints Medprompt e RAG Ontologico

## 1. Sumario Executivo

O Gate 2 formalizou a topologia de quatro agentes especializados, especificou os contratos em XML seguindo padrao Medprompt (sem emojis e em ingles tecnico para maxima eficiencia de tokens), e integrou a base de dados causal completa de fisica da percolacao.

```mermaid
flowchart LR
    A["01 Telemetry Physics<br/>(Lei de Darcy & Lockhart)"] --> B["02 Equipment RAG<br/>(Perfis & Calibracao Moedor)"]
    B --> C["03 Sensory Calibrator<br/>(Sintese & Schema Zod)"]
    C --> D["04 Thermodynamic Auditor<br/>(Guarda Adversarial)"]
```

---

## 2. Topologia dos 4 Agentes Especialistas

| ID | Nome do Agente | Arquivo de Especificacao | Responsabilidade Primaria | Tier Operacional |
| :--- | :--- | :--- | :--- | :--- |
| AG-01 | Telemetry Physics | `.agents/agents/01-telemetry-physics.agent.md` | Calculo exato de EY (%), vazao Q (mL/s) e desvio de fluxo | Deterministico (Zero LLM) |
| AG-02 | Equipment RAG Retriever | `.agents/agents/02-equipment-rag-retriever.agent.md` | Busca local de perfis de dripper, moedores e regras causais | Deterministico (Local JSON) |
| AG-03 | Sensory Calibrator | `.agents/agents/03-sensory-calibrator.agent.md` | Sintese de recomendacoes acionaveis e mutacoes executaveis | Raciocinio Hibrido (LLM + Zod) |
| AG-04 | Thermodynamic Auditor | `.agents/agents/04-thermodynamic-auditor.agent.md` | Auditoria adversarial de invariantes fisicas e anti-alucinacao | Deterministico / Guardrail |

---

## 3. Catalogo de Prompts Medprompt XML

1. `.agents/prompts/sensory-calibrator.prompt.xml`:
   - Axiomas de dinâmica dos fluidos, few-shot causal dinâmico, classificação de regimes hidráulicos e contrato de saída JSON estrito.
2. `.agents/prompts/thermodynamic-auditor.prompt.xml`:
   - Guardrails irrevogáveis: bloqueio de moagem fina para bebidas amargas/sobre-extraídas, teto de temperatura da água e prevenção de canalização.
3. `.agents/prompts/voice-synthesis-barista.prompt.xml`:
   - Narração falada de bancada (8 a 12s), sanitizada de jargões acadêmicos frios e orientada a ações corporais diretas do barista.

---

## 4. RAG Ontologico Consolidado

- **Arquivo**: `.agents/rag/coffee-extraction-ontology.json`
- **Fundamentacao Teorica**:
  - Lockhart (1957) — SCA Brewing Control Chart
  - Jonathan Gagne (2020) — The Physics of Filter Coffee (Lei de Darcy e migracao de finos)
  - Christopher Hendon (2016) — Quimica de cations da agua
- **Equipamentos Cobertos**:
  - Perfis: `domestic_preground`, `enthusiast_grinder`, `pro_barista`
  - Moedores: Kingrinder K6, Timemore C2/C3, Comandante C40, Baratza Encore, 1Zpresso JX-Pro, Fellow Ode Gen 2
  - Regras Causais: 12 cenarios combinatorios (amargo, acido, fraco, equilibrado x rapido, normal, lento).

---

## 5. Status de Aprovacao

- **Status**: COMPLETED
- **Data de Homologacao**: 2026-11-16
- **Responsavel**: Senior AI Engineer
