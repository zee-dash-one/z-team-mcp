---
id: z-team-mcp.8-zteam-pipeline-review-improvements-4
title: "Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 4)"
summary: "Parte 4 de Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade): 6. Skills por agente × fase × tipo de projeto; 7. Priorização sugerida (execução futura); 8. Checklist de verificação (q"
kind: reference
tags: [z-team-mcp, 8, zteam, pipeline, review, improvements]
status: stable
updated: 2026-10-13
parent: z-team-mcp.8-zteam-pipeline-review-improvements
---

# Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 4)

## Contexto

Parte 4 de 5 de [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade)](8-zteam-pipeline-review-improvements.md). Seções: 6. Skills por agente × fase × tipo de projeto; 7. Priorização sugerida (execução futura); 8. Checklist de verificação (quando implementado); 9. Fora de escopo deste documento.

## 6. Skills por agente × fase × tipo de projeto

### 6.1 Objetivo

Skills **bem definidas, focadas**, usadas em cada stage — não um monolito. Declaram: papel, fase, tipos aplicáveis, entradas, saídas, DoD, anti-padrões.

**Nota:** distintas da **skill de uso do zteam** (harness em §2.2).

### 6.2 Localização proposta

- `.zteam/skills/<agent>/<phase>/` ou por `projectType`
- Espelho Cursor opcional para `inherit`
- Runtime resolve `(role, phase, projectType)` e injeta no prompt (`role-prompts.ts` (`../../src/role-prompts.ts`))

### 6.3 Fases canônicas

| Fase id | Agente | Notas |
|---------|--------|-------|
| `requirements` | SA | Pré-reqs / requirements |
| `juice` | UX | Score + addendum |
| `technologies` | TA | Stack + padrões |
| `look-and-feel` | UX | `ui-ux.md` + flows |
| `todo-plan` | SA | Todo |
| `spec-write` | SA | Spec por slug |
| `spec-flow` | UX | Enrich fluxo |
| `spec-tech` | TA | Enrich técnico |
| `tdd-red` | QA | Testes falhando |
| `implement` | SE | Green |
| `tdd-verify` | QA | Verify |
| `analyze` | Qualquer / todos | Modo review §2.4 |
| `summary` | SA | User report |

### 6.4 Exemplos de skills

| Skill | Foco |
|-------|------|
| `sa-requirements-webgame` | Loops, score, telas, input |
| `sa-requirements-crud` | Entidades, list/detail |
| `ux-flow-webgame` | Overlays / exclusão |
| `ux-flow-webapp` | Nav / forms |
| `ta-stack-webgame` | Game loop + chrome seguro |
| `ta-stack-backend` | Rotas / persistência |
| `qa-tdd-red-screenflow` | Red tests de overlays |
| `qa-tdd-red-api-contract` | Red tests de API |
| `se-implement-tdd-green` | Só o necessário para green |
| `qa-analyze-coverage` | Analyze-role QA |
| `*-analyze-*` | Parecer por papel sem implementar |

### 6.5 Matriz de resolução

```text
skillKey = resolve(role, phase, projectType)
  → try exact:  {role}-{phase}-{projectType}
  → else fall:  {role}-{phase}-core
```

### 6.6 Critérios de aceite (catálogo)

1. Cada skill ≤ 1 página: missão, checklist, anti-padrões, artefactos.
2. Piloto completo `webgame` + `crud`.
3. Playbook e grafo referenciam `skillKey` (incl. fatias §2).
4. Catálogo versionado com o pacote (anti-drift skill↔MCP).

---

## 7. Priorização sugerida (execução futura)

### P0 — Desbloqueia confiabilidade e DoD

| ID | Item | Origem |
|----|------|--------|
| P0-1 | R-MCP-01 / R-MCP-02 — surface + schema (`workflow`, `slug`, …) | Review §1 |
| P0-2 | **Capacidades isoladas setup** (§2.2) — config / skill / `.docs` bootstrap | Pedido + Review §1.1 |
| P0-3 | R-CFG-01 / R-CFG-02 — template + sem inject 9router | Review §1.3 |
| P0-4 | R-MCP-03 / R-DOC-01 — dual runtime + UX nos exemplos | Review §1.4 |
| P0-5 | **TDD reorder** (§3) | Pedido + §8 |
| P0-6 | R-QA-01 / R-SE-01 / R-SPEC-01 — anti falso verde | Review §8 |

### P1 — Fatias de trabalho + UX

| ID | Item | Origem |
|----|------|--------|
| P1-1 | **Uma feature** (§2.3 / §2.5) — time completo, 1 slug | Pedido |
| P1-2 | **Só docs/specs** endurecido (§2.3) | Pedido |
| P1-3 | **Só testes** de um requisito (§2.3) | Pedido |
| P1-4 | **Analyze-all / analyze-role** (§2.4) | Pedido |
| P1-5 | UI/UX ownership (§4) — `## Flow & states` | Pedido + §8.3 |
| P1-6 | R-TA-01 / R-PB-01 — DOM seguro + subagent UX | Review §8 / §2.2 |

### P2 — Tipagem e skills

| ID | Item | Origem |
|----|------|--------|
| P2-1 | Taxonomia + `projectType` (§5) | Pedido |
| P2-2 | Gates por tipo (§5.4) | Pedido |
| P2-3 | Catálogo skills agente×fase×tipo (§6) | Pedido |
| P2-4 | R-PB-02 — prompts enxutos | Review §2.2 |

### P3 — Hosts multi-LLM (Cursor → Copilot → OpenCode)

Preparar o **pacote zteam** para ser consumido por outras LLMs/IDEs: primeiro com riqueza máxima no **Cursor**, depois **GitHub Copilot**, depois **OpenCode**. Cada host precisa de Skills (e config) **diferenciadas** — não um único texto genérico.

| ID | Item | Foco |
|----|------|------|
| P3-1 | **Cursor (rico)** — Skills + rules + MCP wiring de referência; prévias de config (`get`/`write`/`ensure_zteam_setup`), dual-runtime, playbook Task, fatias §2 | Baseline canónico; mais completo |
| P3-2 | **GitHub Copilot** — Skills/instruções adaptadas (agent instructions / `.github` ou equivalente Copilot); config e prévias sem assumir Cursor Task/`GetDynamicTools`; como chamar MCP ou CLI `npm run pipeline` | Segundo host |
| P3-3 | **OpenCode** — Skills + config para OpenCode; mapear tools/CLI; prévias de setup e limites do host | Terceiro host |

### P4 — Higiene e documentação viva

| ID | Item | Foco |
|----|------|------|
| P4-1 | **Limpeza do repo** — analisar ficheiros; manter só o necessário ao MCP/orquestrador | Reduzir ruído e drift |
| P4-2 | **README alinhado ao workflow atual** — grafo, TDD, fatias, tools, dual-runtime | Única narrativa pública |

**Contrato comum (todas as P3-*):**

1. Skill de **uso** do zteam **por host** (paths, como descobrir tools, restart MCP/CLI).
2. Bloco de **configuração prévia** diferenciado: models, `projectType`, `workspaceRoot`/`cwd`, o que o host não tem (ex.: Copilot sem `delegationPlaybook` Cursor).
3. Melhorar informações prévias (bootstrap, `needsConfig`, allowlists) **sem** misturar instruções Cursor-only nos outros hosts.
4. Catálogo partilhado de conceitos (workflows, fatias) + **adapters** por LLM/IDE.

Ver também secção **§11** abaixo.

---

## 8. Checklist de verificação (quando implementado)

- [x] Config template com `uiUxDesigner`; sem `mixed_runtime` por omitir UX
- [x] Capacidades setup: só config / só skill / bootstrap `.docs` (`ensure_zteam_setup`)
- [x] Grafo/playbook: **QA-red antes de SE**
- [x] Specs UI com `## Flow & states` quando UI (prompt UX)
- [x] Workflows `tests` | `analyze` + params `slug`/`role`/`scope`
- [x] Skills piloto roles (webgame/crud/screenflow) sob `.zteam/skills/roles/`
- [x] README topo alinhado a TDD + tools + workflows + Matriz das 9 Camadas + workflows por partes e completo
- [x] Limpeza repo (G1 — postmortems históricos removidos)
- [x] **Matriz das 9 Camadas (System Design + AI Stack):** tabela `adopt | defer | none` em `technologies.md`, defaults em `ta-technologies-*`, qualifier `qa-tdd-red-ai-rag.md` e crítico bidirecional em `findArchitectureCoverageGaps` (§12)
- [ ] Capacidade **uma feature** (1 slug) — param existe; endurecer filtro SE
- [ ] Allowlist writes por capacidade (docs-only sandbox) — parcial
- [ ] Skills/config **Copilot** / **OpenCode**
- [ ] Regressão Pacman-Z §8: overlays em fixture de smoke dedicada

---

## 9. Fora de escopo deste documento

- Hotfix do CSS/`[hidden]` no app Pacman-Z.
- Capacidade do provider 9router / limites de tokens (postmortems anteriores).
- Implementar adapters Copilot/OpenCode **antes** do MCP Cursor estável (P0–P1) — P3 depende da surface estável.

---
