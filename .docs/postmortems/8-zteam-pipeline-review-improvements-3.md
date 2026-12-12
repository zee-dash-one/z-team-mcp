---
id: z-team-mcp.8-zteam-pipeline-review-improvements-3
title: "Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 3)"
summary: "Parte 3 de Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade): 3. TDD — testes primeiro, código depois; 4. UI/UX dono do fluxo por funcionalidade; 5. Estratégia de tipo de projeto."
kind: reference
tags: [z-team-mcp, 8, zteam, pipeline, review, improvements]
status: stable
updated: 2026-10-13
parent: z-team-mcp.8-zteam-pipeline-review-improvements
---

# Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 3)

## Contexto

Parte 3 de 5 de [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade)](8-zteam-pipeline-review-improvements.md). Seções: 3. TDD — testes primeiro, código depois; 4. UI/UX dono do fluxo por funcionalidade; 5. Estratégia de tipo de projeto.

## 3. TDD — testes primeiro, código depois

### 3.1 Problema (histórico) — TDD **entregue**

Antes: `… → scaffold → SE* → QA* → …` (Pacman-Z: QA omitiu screen-flow). **Hoje:** `… → scaffold → qaTddRed → SE → qaVerify` — ver grafo em `README.md` (`../../README.md#modes--workflows`) e nó `qaTddRed` em `src/orchestrator.ts`.

### 3.2 Ordem alvo

```text
… → scaffold → QA (red: testes a partir das specs) → SE (green: código até passar) → QA (verify + gaps / regressão) → …
```

Aplicar a `full`, `feature` (1 slug), `resume`. Em `punch` / `fix`: QA-red só para o escopo reaberto; depois SE; depois QA-verify. Em **só testes**: apenas QA-red (e opcionalmente verify se já houver código).

### 3.3 Responsabilidades

| Fase | Agente | Faz | Não faz |
|------|--------|-----|---------|
| **TDD-red** | QA | Escreve testes **falhando** alinhados a use cases, ACs, screen-flow, exclusão de estados | Não implementa produto; não marca spec `[x]` |
| **TDD-green** | SE | Implementa até os testes do batch passarem; Clean Code + self-check; `verifyDelivery` / `tsc` | Não reduz cobertura para “ficar verde” |
| **TDD-verify** | QA | Roda suite; adiciona gaps/regressão; tech debt de spec incompleta | Não é a **primeira** descoberta do DoD — isso foi o red |

### 3.4 Critérios de aceite (processo)

1. Para cada slug marcado para implementação, existem testes red **antes** do primeiro write SE desse slug.
2. `markTodoDone` / `[x]` só após green + verifyDelivery.
3. Specs de UI/fluxo **obrigam** testes DOM/router/overlay no red.
4. Falso verde Pacman-Z (§8) seria pipeline FAIL na fase red ou verify.

### 3.5 Impacto de implementação (futuro)

- Grafo / playbook: nó `qaTddRed` antes de `softwareEngineer`.
- `src/role-prompts.ts` (`../../src/role-prompts.ts`): `qaEngineerTddRedPrompt` vs `qaEngineerVerifyPrompt`.
- `verifyDelivery` e métricas red→green→verify em `pipeline-result.json`.

---

## 4. UI/UX dono do fluxo por funcionalidade

### 4.1 Problema

Hoje UX cobre juice e look-and-feel (`.docs/ui-ux.md`) + enrich por slug. No Pacman-Z isso **não** exigiu matriz testável de exclusão de overlays — contrato fraco → escape (§8.3).

### 4.2 Ownership desejado

Para **cada** funcionalidade/spec com superfície humana, UI/UX é responsável por:

1. **Mapa de fluxo** — estados, telas, overlays, modais, loading, empty, error.
2. **Matriz de exclusão** — estados mutuamente exclusivos (ex.: `busy ⊥ paused ⊥ playing`).
3. **Transições** — gatilhos e feedback/juice por transição.
4. **Critérios testáveis** — linguagem que o QA-red vira assertiva.
5. **Alinhamento com TA** — state machine / padrão DOM seguro.

### 4.3 Pontos no grafo

| Momento | Artefacto / ação |
|---------|------------------|
| Pós-requirements (juice) | Reforçar fluxos críticos |
| Look-and-feel | `.docs/ui-ux.md` → secção **Flows & exclusive chrome** |
| Enrich por slug | `## Flow & states` obrigatória + ACs testáveis |
| Pré-SE / gate | Spec sem flow (quando `needsUiFlow`) → `spec_incomplete` |
| TDD-red / feature única | Testes de fluxo derivados desta secção |

### 4.4 Critério de aceite (produto)

O defeito §8 (PAUSED + Generating maze + gameplay) **seria barrado** por matriz UX + teste red de exclusivity + SE green.

### 4.5 Flag por tipo de projeto

`needsUiFlow` true para `webgame`, `webapp`, `mobile`, `frontend`, `fullstack` com UI; false/leve para `backend`, `library`, `cli-dos` sem TUI (ver §5).

---

## 5. Estratégia de tipo de projeto

### 5.1 Por quê

Scaffold, DoD, skills e rigor de UX/TDD diferem entre **webgame**, **CRUD** e **backend**. Sem tipagem, o pipeline aplica o mesmo molde.

### 5.2 Taxonomia inicial (extensível)

| `projectType` | Exemplos | Ênfases |
|---------------|----------|---------|
| `webgame` | Pacman-Z, canvas/DOM games | Screen-flow, input, loops, overlays, juice |
| `crud` | Admin, inventário | Forms, validação, list/detail, API |
| `webapp` | SaaS UI genérico | Navegação, auth UX, empty/error |
| `mobile` | App / PWA mobile-first | Nav stacks, gestos |
| `cli-dos` | CLI / TUI | Args, exit codes, stdout |
| `backend` | API / workers | Endpoints, schemas, authz |
| `frontend` | UI sem backend no escopo | Componentes, rotas |
| `fullstack` | App + API | Contratos FE↔BE, E2E mínimos |
| `library` | Pacote | API pública, testes de contrato |
| `desktop` | App desktop | Janelas, filesystem (leve no MVP) |
| `other` | Fora da lista | Perfil + gates custom |

### 5.3 Quando e onde definir

1. **Cedo:** capacidade **config** (§2.2) / `@zteam/config` / SA — `projectType` em `.zteam/config.json` e/ou `.docs/project-type.md`.
2. Heurística a partir de `userIdea` + confirmação humana.
3. Consumidores: TA, scaffold, UX (`needsUiFlow`), QA-red, skills (§6), fatias §2.3.

### 5.4 Gates por tipo (exemplos)

| Tipo | Gate mínimo além do genérico |
|------|------------------------------|
| `webgame` | Screen-flow + testes de chrome/overlay |
| `crud` | Matriz CRUD + form/API |
| `webapp` / `frontend` | Rotas + empty/error |
| `mobile` | Nav stack + loading |
| `backend` | Contratos de endpoint + falha/auth |
| `fullstack` | Um caminho FE→BE coberto |
| `cli-dos` | Help + exit codes |
| `library` | Export surface + testes de API |

---
