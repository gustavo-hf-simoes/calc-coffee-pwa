# Gate 3: Orquestracao Oficial @langchain/langgraph e Validacao Zod

## 1. Sumario Executivo

O Gate 3 substituiu definitivamente qualquer prototipo caseiro de maquina de estados pela biblioteca oficial do ecossistema de producao: `@langchain/langgraph` e `@langchain/core`, em conjunto com `zod` para validacao estrita de tipos em tempo de execucao.

```mermaid
flowchart TD
    START([START]) --> N1["Node 1: Telemetry Physics<br/>Calcula EY e Vazao Q"]
    N1 --> N2["Node 2: Equipment RAG<br/>Recupera Ontologia e Perfil"]
    N2 --> N3["Node 3: Sensory Calibrator<br/>Sintetiza Diagnostico e Valida Zod"]
    N3 --> N4["Node 4: Thermodynamic Auditor<br/>Audita Invariantes Adversariais"]
    N4 --> COND{Invariantes Aprovadas?}
    COND -->|Sim| END([END])
    COND -->|Nao| SANITIZE["Sanitizacao Termodinamica"] --> END
```

---

## 2. Dependencias Oficiais Instaladas

| Pacote | Versao | Finalidade |
| :--- | :--- | :--- |
| `@langchain/langgraph` | ^0.2.x | Orquestracao de grafos de estado ciclicos e DAG com canais tipados |
| `@langchain/core` | ^0.3.x | Tipos base, mensagens e abstracoes de execucao |
| `zod` | ^3.23.x | Validacao de schema e sanitizacao de payloads de IA |

---

## 3. Implementacao do Grafo (`js/coach/official-langgraph-agent.mjs`)

1. **Definicao do Estado (Annotation.Root)**:
   - `input`: Dados brutos de telemetria da bancada.
   - `physics`: Metricas computadas (EY, vazao, regime de fluxo).
   - `ragContext`: Regra causal, perfil hidraulico e tabela do moedor.
   - `compiledPrompt`: Template de prompt Medprompt instanciado.
   - `diagnosisOutput`: Recomendacoes validadas com Zod.
   - `guardrail`: Veredito de auditoria fisica.
   - `executionTrace`: Linha do tempo dos nos executados com latencia.

2. **Validacao Zod**:
   - `BrewInputSchema`: Assegura valores positivos para dose, agua e tempo.
   - `DiagnosisOutputSchema`: Garante exatamente 3 recomendacoes, prefixo `(Recomendado)` e presenca do objeto `executableMutation`.

3. **Exportacoes Oficiais**:
   - `compiledBrewGraph`: Instancia compilada do StateGraph.
   - `runOfficialBrewCopilot(input)`: Funcao de alto nivel para execucao direta.
   - `getOfficialGraphMermaid()`: Exportacao do diagrama Mermaid oficial do grafo.

---

## 4. Status de Aprovacao

- **Status**: COMPLETED
- **Data de Homologacao**: 2026-11-16
- **Responsavel**: Senior AI Engineer
