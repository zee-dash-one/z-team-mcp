---
id: z-team-mcp.8-zteam-pipeline-review-improvements-5
title: "Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 5)"
summary: "Parte 5 de Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade): 10. Conclusão; 11. Multi-host LLM — Skills e configuração por IDE; 12. Matriz das 9 Camadas (System Design + AI Stack)."
kind: reference
tags: [z-team-mcp, 8, zteam, pipeline, review, improvements]
status: stable
updated: 2026-10-13
parent: z-team-mcp.8-zteam-pipeline-review-improvements
---

# Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 5)

## Contexto

Parte 5 de 5 de [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade)](8-zteam-pipeline-review-improvements.md). Seções: 10. Conclusão; 11. Multi-host LLM — Skills e configuração por IDE; 12. Matriz das 9 Camadas (System Design + AI Stack).

## 10. Conclusão

O review mostrou falhas estruturais: **porta de entrada zteam** (MCP/skill/config em drift), **falta de capacidades isoladas** (setup e fatias de trabalho), e **qualidade de entrega** (código antes de testes de UI; UX sem ownership de fluxo; molde único por tipo de projeto).

A correção sustentável é: alinhar MCP; expor **partes isoladas**; **TDD**; **UI/UX** dono do fluxo; **tipo de projeto** + **skills focadas**; e depois **Skills/config por host LLM** (Cursor rico → Copilot → OpenCode). Só então “pipeline ok” volta a significar produto pronto — não suite verde oca.

---

## 11. Multi-host LLM — Skills e configuração por IDE

### 11.1 Objetivo

O orquestrador deve ser **usável por outras LLMs**, com onboarding e Skills **específicos** por ambiente:

| Ordem | Host | Riqueza esperada |
|-------|------|------------------|
| 1º | **Cursor** | Máxima: MCP tools, `@zteam`, rules, Task playbook, dual-runtime |
| 2º | **GitHub Copilot** | Alta: agent skills/instructions + CLI/MCP se disponível; sem depender de Task/`inherit` Cursor |
| 3º | **OpenCode** | Completa para o que o host oferece; mapear CLI `npm run pipeline` / MCP stdio |

### 11.2 O que diferenciar por LLM/host

| Dimensão | Cursor | Copilot | OpenCode |
|----------|--------|---------|----------|
| Descoberta de tools | GetDynamicTools / `user-zteam` | Catálogo MCP do Copilot ou só CLI | Config OpenCode + CLI |
| Runtime `inherit` | Playbook Task | Tipicamente **não** — forçar 9router ou CLI | Conforme suporte |
| Skill de uso | `.cursor/skills/zteam` + `.zteam/skills` | Skill/instructions Copilot (path canónico a definir) | Skill OpenCode (path canónico a definir) |
| Prévias de config | `get`/`write`/`ensure_zteam_setup` | Mesmos conceitos; passos sem UI Cursor | Idem |
| Exemplos | `@zteam/config`, Task stages | “Abre agent → cola skill → `npm run pipeline`” | Equivalente OpenCode |

### 11.3 Entregáveis (tarefas P3-1..3)

1. **P3-1 Cursor:** enriquecer skill/rules com matriz de capacidades §2, tools MCP completas, restart MCP, `uiUxDesigner` obrigatório, fatias feature/tests/analyze.
2. **P3-2 Copilot:** pacote de Skill + guia de config prévia (models, `projectRoot`, sem `delegationPlaybook`); testes manuais de smoke via CLI.
3. **P3-3 OpenCode:** idem para OpenCode; documentar limitações e caminho CLI-first.

Núcleo partilhado (não duplicar lógica): workflows, `projectType`, TDD, allowlists — só a **casca de host** muda.

---

## 12. Matriz das 9 Camadas (System Design + AI Stack)

Para cobrir de ponta a ponta as 9 camadas de arquitetura moderna (**1. Clients & Interfaces · 2. Edge, DNS & Traffic · 3. APIs & Service Layer · 4. Messaging & Workflows · 5. Data, Storage & Cache · 6. Search, Vector & Retrieval · 7. AI, RAG & Agents [produto] · 8. Eval, Compute & Deployment · 9. Security & Observability**) sem estourar limites de tokens do 9router nem poluir apps simples:

### 12.1 Solução A — Tabela compacta nos 11 H2 existentes de `technologies.md`

- **Sem novos H2 obrigatórios** (evita `LlmContentError("parse_failed")` em modelos free) e **sem flags booleanas no SA**.
- O TA inclui sob `## Technology decisions` (ou `## Specialized services`) uma única **tabela de 9 linhas** onde cada camada recebe `adopt` | `defer` | `none`, a escolha técnica e o gatilho/nota.
- Apenas camadas **`adopt`** são detalhadas nos H2 correspondentes (`## Data persistence`, `## Schemas / API exposure`, `## Security`, `## Hosting / publish target`).
- **Regra de ouro (Harness vs Produto):** a Camada 7 (*AI, RAG & Agents*) refere-se exclusivamente ao **produto gerado**; o harness do orquestrador (LangGraph + MCP + Cursor/9router) nunca entra como dependência do app salvo se o próprio app for um agente/MCP.

### 12.2 Solução B — Perfis default por `projectType` nas skills `ta-technologies-*`

Injetados automaticamente via `resolveSkill` (`src/skill-resolve.ts`), garantindo zero-bloat:

| `projectType` | Camadas `adopt` por defeito | Camadas `none` por defeito (salvo pedido na `userIdea`) |
|---|---|---|
| `webgame` / `frontend` | 1 (Clients), 8 (Vitest + build estático) | 2, 3, 4, 6, 7 (`5` = localStorage/memória, `9` = mínimo) |
| `crud` / `webapp` | 1, 3 (REST), 5 (DB), 8, 9 (Auth/Validação) | 2 (Edge), 4 (Filas), 6 (Vector), 7 (AI) |
| `backend` | 3 (API), 5 (DB/Cache), 8, 9 (Auth/Logs) | 1 (UI), 6, 7 |
| `fullstack` | 1, 2 (Edge/CDN), 3, 5, 8, 9 | 4, 6, 7 |

### 12.3 Solução C — Crítico de arquitetura bidirecional (`findArchitectureCoverageGaps`)

Evoluir `findArchitectureCoverageGaps` em `src/verify-delivery.ts` (`../../src/verify-delivery.ts`) (heurística determinística, zero custo LLM):

1. **Ideia → Tecnologias → Specs:**
   - Sinais de **fila / webhook / job assíncrono** na `userIdea` ou `requirements.md` exigem Camada 4 ativa em `technologies.md` + slug de spec correspondente.
   - Sinais de **RAG / embeddings / busca semântica / LLM / chatbot** exigem Camadas 6, 7 e estratégia de Eval na 8 + slug de spec.
   - Sinais de **OAuth / OIDC / JWT / RBAC / multi-tenant** exigem Camada 9 explícita + slug de spec.
2. **Inverso (anti-overengineering):**
   - Se `technologies.md` adota Redis, Kafka, S3, Pinecone ou OAuth, mas **nenhuma spec** em `.docs/specs/*.spec.md` referencia a camada, o crítico acusa *camada órfã* (reabre TA/specs).
3. **Parser (`assertParsedTechSummaryAndBody`):** validar presença dos H2 obrigatórios e da tabela das 9 camadas.

### 12.4 Solução D — Qualifiers de TDD conectados às camadas

- **Camadas 1–2:** cobertas por `screenflow` e `forms`.
- **Camadas 3, 4, 5, 9 (API, Filas, Dados, Auth):** cobertas por `api-contract` (`qa-tdd-red-api-contract.md` / `qa-tdd-verify-api-contract.md`).
- **Camadas 6, 7, 8 (Vector/RAG + AI/Agents + Eval):** qualifier planejado `ai-rag` (`qa-tdd-red-ai-rag.md`) exigindo mock determinístico de LLM/embeddings nos testes unitários + contrato de schema/fallback.
