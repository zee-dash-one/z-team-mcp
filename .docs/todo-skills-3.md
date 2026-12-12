---
id: z-team-mcp.todo-skills-3
title: "Todo — skills (role × phase × projectType) (parte 3)"
summary: "Parte 3 de Todo — skills (role × phase × projectType): Planned (sem ficheiro ainda) — P2/P3; N/A — nós sem skill LLM; Wiring (H4) — concluído; Checklist fase 9 — concluído."
kind: reference
tags: [z-team-mcp, todo, skills]
status: stable
updated: 2026-10-13
parent: z-team-mcp.todo-skills
---

# Todo — skills (role × phase × projectType) (parte 3)

## Contexto

Parte 3 de 3 de [Todo — skills (role × phase × projectType)](todo-skills.md). Seções: Planned (sem ficheiro ainda) — P2/P3; N/A — nós sem skill LLM; Wiring (H4) — concluído; Checklist fase 9 — concluído.

## Planned (sem ficheiro ainda) — P2/P3

| ID | Skill key sugerida | Role | Phase | Type | Notas |
|----|-------------------|------|-------|------|-------|
| P-SA-M1 | sa-requirements-mobile | sa | requirements | mobile | Nav stacks, gestos |
| P-SA-C1 | sa-requirements-cli-dos | sa | requirements | cli-dos | Args, exit codes |
| P-SA-L1 | sa-requirements-library | sa | requirements | library | API pública |
| P-SA-F1 | sa-requirements-frontend | sa | requirements | frontend | UI-only |
| P-SA-FS1 | sa-requirements-fullstack | sa | requirements | fullstack | FE↔BE |
| P-SA-D1 | sa-requirements-desktop | sa | requirements | desktop | Janelas FS leve |
| P-UX-M1 | ux-flow-mobile | ux | spec-flow | mobile | Stack nav |
| P-UX-FS1 | ux-flow-fullstack | ux | spec-flow | fullstack | Journey FE→BE |
| P-TA-W1 | ta-technologies-webapp | ta | technologies | webapp | SPA patterns |
| P-TA-M1 | ta-technologies-mobile | ta | technologies | mobile | PWA/mobile |
| P-TA-L1 | ta-technologies-library | ta | technologies | library | Package surface |
| P-TA-C1 | ta-technologies-cli-dos | ta | technologies | cli-dos | CLI layout |
| P-QA-M1 | qa-tdd-red-mobile | qa | tdd-red | mobile | Nav/loading |
| P-QA-C1 | qa-tdd-red-cli | qa | tdd-red | cli-dos | Help/exit |
| P-QA-L1 | qa-tdd-red-library | qa | tdd-red | library | Export contract |
| P-SE-W1 | se-tdd-green-webapp | se | tdd-green | webapp | Routes/forms |
| P-SE-B1 | se-tdd-green-backend | se | tdd-green | backend | Handlers |
| P-AN-* | {role}-analyze-{type} | * | analyze | * | Parecer por tipo |

---

## N/A — nós sem skill LLM

| Node | Motivo |
|------|--------|
| workflowRouter, punch/fix/resumePrepare | Heurística / prepare |
| fidelityCriticRequirements | Heurística |
| deliveryCriticArchitecture / Delivery | Heurística (playbook SE critic = stub se-delivery-critic-core) |
| scaffoldPrepare, bootstrapFix, orchestratorFinalize | Sem LLM de papel |

---

## Wiring (H4) — concluído

- [x] `resolveSkill` / `resolveSkillSync` + `skillFileCandidates` em [`src/skill-resolve.ts`](../src/skill-resolve.ts)
- [x] Inject corpo da skill no SystemMessage via `invokeRoleLlm` (`messagesWithActiveSkill`)
- [x] Playbook Cursor: `skillKey` + excerpt nas `instructions`
- [x] Smoke: `npm run smoke:skill-resolve` (webgame → screenflow; backend → api-contract)
- [x] **9b team discuss:** lab `samples/zteam-skills-lab` + per-role analyze → apply P0 pilots

---

## Checklist fase 9 — concluído

- [x] Charter neste ficheiro + [roles/README](../.zteam/skills/roles/README.md)
- [x] Este catálogo
- [x] Stubs core + tipo prioritário (ver ON_DISK_SKILLS)
- [x] [postmortems/README](./postmortems/README.md) mínimo
- [x] Smoke on-disk
- [x] Team analyze (SA/TA/UX/SE) applied to P0 skills; QA reconciled
- [x] H4 runtime resolve + inject + smoke
