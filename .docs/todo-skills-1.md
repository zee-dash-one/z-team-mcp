---
id: z-team-mcp.todo-skills-1
title: "Todo — skills (role × phase × projectType) (parte 1)"
summary: "Parte 1 de Todo — skills (role × phase × projectType): Charter (Fase 9); Próximo trabalho; On disk (stub | pilot) — smoke verifica estes paths."
kind: reference
tags: [z-team-mcp, todo, skills]
status: stable
updated: 2026-10-13
parent: z-team-mcp.todo-skills
---

# Todo — skills (role × phase × projectType) (parte 1)

## Contexto

Parte 1 de 3 de [Todo — skills (role × phase × projectType)](todo-skills.md). Seções: Charter (Fase 9); Próximo trabalho; On disk (stub | pilot) — smoke verifica estes paths.

## Charter (Fase 9)

Skills **focadas** (≤1 página) por `(role, phase, projectType|qualifier)` injectadas em `invokeRoleLlm` / playbook Cursor — sem monolito. Distintas da skill de **uso** zteam (`.cursor/skills/zteam`, `.zteam/skills/SKILL.md`).

### Taxonomia

| Campo | Valores |
|-------|---------|
| Role | `sa` · `ta` · `ux` · `se` · `qa` |
| Phase | `bootstrap` · `requirements` · `juice` · `technologies` · `look-and-feel` · `todo-plan` · `spec-write` · `spec-flow` · `spec-tech` · `tdd-red` · `tdd-green` · `tdd-verify` · `fix` · `summary` · `tech-debt` · `analyze` · `delivery-critic` |
| projectType | `core` · `webgame` · `webapp` · `crud` · `backend` · `frontend` · `fullstack` · `mobile` · `cli-dos` · `library` · `desktop` · `other` |
| Qualifier | `screenflow` · `api-contract` · `forms` (quando span tipos) |

**Ficheiro:** `{role}-{phase}-{qualifier|projectType}.md`

### Resolução

```text
exact {role}-{phase}-{projectType|qualifier} → else {role}-{phase}-core
```

```mermaid
flowchart TD
  detect[projectType] --> resolve[resolve]
  resolve -->|hit| skill[role-phase-type]
  resolve -->|miss| core[role-phase-core]
```

### Fora de escopo

- Skills para nós heurísticos (`fidelityCritic`, `scaffoldPrepare`, …) além do stub `se-delivery-critic-core`
- Hosts multi-LLM além do índice em [`.zteam/skills/hosts/`](../.zteam/skills/hosts/) (Copilot / OpenCode — ver postmortem 8 §11)

---

## Próximo trabalho

- [x] **9-Layer System Design + AI Stack:** incluir tabela das 9 camadas (`adopt | defer | none`) nas skills `ta-technologies-*`, qualifier `qa-tdd-red-ai-rag.md` e no validador/crítico (`validateTechDocumentStructure` + `findArchitectureCoverageGaps`) — ver [README — Technology phase](../README.md#technology-phase-docstechnologiesmd--9-layer-matrix) e [postmortem 8 §12](./postmortems/8-zteam-pipeline-review-improvements-5.md#12-matriz-das-9-camadas-system-design--ai-stack)
- [ ] Enriquecer stubs P0/P1 → `ready` com validação por `projectType` (webgame, crud, webapp, backend)
- [ ] Re-run QA analyze quando 9router estável (lab QA body empty ×2)
- [ ] Tipos planned (mobile, cli-dos, …) após P0/P1
- [ ] Itens abertos do [postmortem 8 §8](./postmortems/8-zteam-pipeline-review-improvements-4.md#8-checklist-de-verificação-quando-implementado) (allowlists, Copilot/OpenCode, fixture Pacman overlays)

---

## On disk (stub | pilot) — smoke verifica estes paths

Lista de ficheiros que **devem existir** sob `.zteam/skills/roles/`:

```
# ON_DISK_SKILLS
sa-bootstrap-core.md
sa-requirements-core.md
sa-requirements-crud.md
sa-requirements-webgame.md
sa-requirements-webapp.md
sa-requirements-backend.md
sa-todo-plan-core.md
sa-spec-write-core.md
sa-summary-core.md
sa-tech-debt-core.md
sa-analyze-core.md
ux-juice-core.md
ux-juice-webgame.md
ux-juice-webapp.md
ux-look-and-feel-core.md
ux-look-and-feel-webgame.md
ux-spec-flow-core.md
ux-flow-webgame.md
ux-flow-webapp.md
ux-analyze-core.md
ta-technologies-core.md
ta-technologies-webgame.md
ta-technologies-backend.md
ta-technologies-crud.md
ta-spec-tech-core.md
ta-spec-tech-webgame.md
ta-analyze-core.md
se-tdd-green-core.md
se-implement-tdd-green.md
se-tdd-green-webgame.md
se-tdd-green-crud.md
se-fix-core.md
se-analyze-core.md
se-delivery-critic-core.md
qa-tdd-red-core.md
qa-tdd-red-screenflow.md
qa-tdd-red-api-contract.md
qa-tdd-red-forms.md
qa-tdd-red-ai-rag.md
qa-tdd-verify-core.md
qa-tdd-verify-screenflow.md
qa-tdd-verify-api-contract.md
qa-analyze-core.md
qa-analyze-coverage.md
README.md
```

---
