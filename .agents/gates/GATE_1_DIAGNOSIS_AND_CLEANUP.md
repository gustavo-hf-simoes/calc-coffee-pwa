# Gate 1: Diagnostico, Limpeza Estrutural e Higienizacao da Raiz

## 1. Sumario Executivo

O Gate 1 consolidou a higienizacao definitiva do repositorio Calc Coffee, eliminando lixos legados, arquivos temporarios volumosos e pastas de governanca concorrentes (.sdd, .ai-pipeline e .agents/teamwork), unificando a esteira no padrao corporativo `.agents/`.

```mermaid
flowchart TD
    subgraph Legado["Estado Anterior Poluido"]
        A1["Arquivos Soltos na Raiz (ogg, mp3, exe, md)"]
        A2["Pastas Concorrentes (.sdd, .ai-pipeline, knowledge-base)"]
        A3["Logs Antigos de Equipe (.agents/teamwork)"]
    end

    subgraph Higienizacao["Processo de Limpeza"]
        B1["Preservacao da Ontologia Causal (.agents/rag/)"]
        B2["Exclusao Segura de 10 Arquivos Obsoletos"]
        B3["Exclusao de 8 Diretorios Duplicados"]
    end

    subgraph Destino["Estado Consolidado"]
        C1["Raiz Limpa e Prontidao para Producao"]
        C2["Diretorio Unico .agents/ com Gates, Prompts e RAG"]
    end

    Legado --> Higienizacao --> Destino
```

---

## 2. Inventario de Itens Removidos

| Categoria | Item Removido | Motivo da Remocao |
| :--- | :--- | :--- |
| Binario | `cloudflared.exe` (55 MB) | Binario desnecessario na raiz do app mobile/PWA |
| Audio/Media | `WhatsApp Ptt 2026-11-09 at 21.54.08.ogg` | Audio bruto de teste informal |
| Audio/Media | `test_audio.mp3` | Arquivo temporario de sintese |
| Script Legado | `generate_audio.py` | Script legado de geracao descartado |
| Rascunhos | `benchmarking-cafe-app.md`, `DOSSIE_MONETIZACAO...md` | Documentacao comercial desatualizada |
| Rascunhos | `gemini.md`, `plano_implementacao_solicitacoes_eduardo.md` | Rascunhos operacionais anteriores |
| Lockfile | `skills-lock.json` | Lockfile residual de plugins legados |
| Diretorios | `_legacy_backup/`, `tmp/`, `documentos/` | Pastas mortas e temporarias |
| Governanca Duplicada | `.sdd/`, `.ai-pipeline/`, `knowledge-base/` | Unificados sob a arquitetura `.agents/` |
| Orquestracao Falsa | `js/coach/langgraph/` | Substituido pelo `@langchain/langgraph` oficial |
| Logs | `.agents/teamwork/` | Historico morto de subagentes anteriores |

---

## 3. Ativos Preservados e Migrados

1. **Matriz de Causalidade Cientifica**:
   - Origem: `knowledge-base/taxonomy/extraction-causal-matrix.json`
   - Destino: `.agents/rag/coffee-extraction-ontology.json` (32.8 KB, 652 linhas).
2. **Memoria do Dominio (Tier 3)**:
   - Origem: `.ai-pipeline/memory/lessons.md`
   - Destino: `.agents/memory/lessons.md`.
3. **Invariantes e Regras de Seguranca**:
   - Preservadas e codificadas nos prompts XML da esteira oficial.

---

## 4. Status de Aprovacao

- **Status**: COMPLETED
- **Data de Homologacao**: 2026-11-16
- **Responsavel**: Senior AI Engineer
