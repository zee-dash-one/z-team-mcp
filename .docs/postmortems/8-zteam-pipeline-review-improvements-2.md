---
id: z-team-mcp.8-zteam-pipeline-review-improvements-2
title: "Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 2)"
summary: "Parte 2 de Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade): 2. Capacidades isoladas do orquestrador."
kind: reference
tags: [z-team-mcp, 8, zteam, pipeline, review, improvements]
status: stable
updated: 2026-10-13
parent: z-team-mcp.8-zteam-pipeline-review-improvements
---

# Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 2)

## Contexto

Parte 2 de 5 de [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade)](8-zteam-pipeline-review-improvements.md). Seções: 2. Capacidades isoladas do orquestrador.

## 2. Capacidades isoladas do orquestrador

### 2.1 Problema (histórico)

No Pacman-Z original, sem tools de config, o agent improvisou bootstrap (config à mão, skill de outro repo). **Mitigado:** `get_zteam_config` / `write_zteam_config` / `ensure_zteam_setup` e subcomandos na skill.

**Ainda em aberto:** allowlists de write por capacidade (docs-only não deve tocar `src/**`); matriz capacidade → params documentada de ponta a ponta (§2.6–2.7, §8).

### 2.2 Família A — setup / harness (sem time de produto)

Executar **sem** disparar SA→TA→SE→QA de feature:

| Capacidade isolada | O que cobre | Gatilho / superfície desejada |
|--------------------|-------------|-------------------------------|
| **Configurar o projeto** | Só setup: models, maxTokens, scope, gitignore, `projectType`, primaries (incl. UX) | `@zteam/config` + tools MCP `get_zteam_config` / `write_zteam_config` |
| **Config geral zteam** | Ler/escrever `.zteam/config.json`; validar runtime homogéneo; sugerir defaults / snippet em erro | Tools de config + healthcheck de models **sem** pipeline |
| **Skill de uso do zteam** | Instalar/atualizar a skill canónica (`.zteam/skills/SKILL.md`); **não** copiar de projeto irmão | `ensure_zteam_skill` / stage `bootstrap-skill` |
| **Pasta `.docs` (bootstrap)** | Criar/normalizar árvore `.docs/` vazia ou stub **sem** conteúdo de produto gerado por LLM | Bootstrap de pastas + placeholders |

### 2.3 Família B — fatias de trabalho do time

Estas **usam** agentes, mas com escopo delimitado (não greenfield full de N specs):

| Capacidade | O que cobre | Time / papéis | Superfície desejada |
|------------|-------------|---------------|---------------------|
| **Uma feature (spec única)** | Desenvolver **uma** funcionalidade de ponta a ponta como se fosse **uma única spec**: cada papel analisa só a sua parte (SA escopo/AC, UX fluxo, TA encaixe técnico, QA-red, SE-green, QA-verify) | Time **inteiro**, escopo = 1 slug / 1 requisito | `workflow: "feature"` + `slug` **obrigatório**; ou `@zteam/feature <slug\|idea>` |
| **Só docs e specs** | Requirements / technologies / todo / specs / ui-ux — **sem** SE nem QA de implementação | SA + UX + TA (pipeline docs) | `workflow: "docs"` / `@zteam/documentation` — endurecer: zero writes em `src/**` / tests |
| **Só testes de um requisito** | Gerar (TDD-red) ou reforçar testes **apenas** para um requisito/spec — **sem** implementar produto | QA (opcional: SA aponta ACs) | `@zteam/tests` + `slug` / `requirementId`; writes só em `**/*.{test,spec}.*` |
| **Análise (review) por fatia** | Analisar parte do projeto **sem** implementar: todo o time em modo crítico **ou** **um único agente** | Ver §2.4 | `@zteam/analyze` + `scope` + opcional `role` |

**Estado atual:** `src/workflows/` (`../../src/workflows/`) + `README.md` (`../../README.md#modes--workflows`) expõem `docs`, `feature` (+ `slug`), `tests`, `analyze` (+ `scope` / `role`), `punch`, `fix`, `resume`. Pendente: endurecer **uma feature** (1 slug, SE filtrado) e **allowlists** §2.6.

### 2.4 Análise isolada — todo o time ou um agente

| Modo | Papéis | Entrada | Saída típica | Não faz |
|------|--------|---------|--------------|---------|
| **Analyze-all** | SA + TA + UX + SE + QA (cada um a sua lente) | `scope` = pasta, spec, requisito, ou “todo.md item” | Relatório em `.docs/reviews/<scope>-review.md` (ou stdout estruturado): gaps, riscos, DoD fraco | Não marca `[x]`; não escreve código de produto |
| **Analyze-role** | **Um** agente (`systemArchitect` \| `technologyArchitect` \| `uiUxDesigner` \| `softwareEngineer` \| `qaEngineer`) | `scope` + `role` | Parecer focado (ex.: só UX em `screens-flow`; só QA na cobertura de testes) | Não invoca os outros papéis; não implementa |

Exemplos de pedido:

- “Analisa só o fluxo de telas com o UX.”
- “QA: analisa se os testes cobrem `screens-flow`.”
- “Time inteiro: analisa o item `maze-generation` do todo.”

### 2.5 Feature única — contrato do time na mesma spec

Quando o utilizador pede **apenas uma feature**:

```text
slug (ou idea → SA cria 1 spec)
  → SA: AC / use cases daquela spec (ou reusa existente)
  → UX: ## Flow & states só daquela feature
  → TA: encaixe técnico / files to touch
  → QA-red: testes daquela spec
  → SE-green: implementação até verde
  → QA-verify
  → (opcional) SA summary curto da feature
```

Critérios:

1. **Um** slug no todo aberto (ou criado); outros `[ ]` intocados.
2. Cada agente recebe contexto **só** dessa spec + artefactos globais necessários (technologies, ui-ux), não o backlog inteiro.
3. TDD da §3 aplica-se dentro da feature.
4. Finalize não declara o produto “completo” se outras specs ficam abertas — status = feature X done.

### 2.6 Contrato de isolamento (writes)

1. **Sem side-effects indevidos:** “só config” / “só skill” / “só analyze” **nunca** marcam todos `[x]` nem correm SE full.
2. **Allowlist por capacidade:**

| Capacidade | Pode escrever | Não pode escrever |
|------------|---------------|-------------------|
| Config / geral | `.zteam/config.json`, gitignore zteam | `src/**`, `.docs/specs/**` |
| Skill de uso | `.zteam/skills/**` (template do pacote) | Código de app; models (salvo defaults) |
| Docs + specs | `.docs/**`, README status | `src/**`, testes de produto |
| Só testes (1 requisito) | Ficheiros de teste do slug | Implementação de produto; outras specs |
| Uma feature | Spec/todo daquele slug + código/testes **do** slug | Outros slugs; wipe de `.docs` |
| Analyze | `.docs/reviews/**` (ou só retorno MCP) | Código; marcar `[x]` |

3. **Idempotente e auditável:** cada capacidade devolve `ok`, `capability`, paths tocados, `rolesRun`, `nextHint`.
4. **Skill = MCP:** subcomandos e params (`workflow`, `slug`, `role`, `scope`) alinhados — zero drift (§3.1 do review).

### 2.7 Critérios de aceite

1. **Só configurar** o projeto e parar — sem `run_development_pipeline` full.
2. **Só** garantir skill + README zteam a partir do template do pacote.
3. **Só docs e specs** (`workflow: "docs"`) sem SE/QA de código.
4. **Só testes** de um requisito/slug (`@zteam/tests` + `slug`).
5. **Uma feature** com time completo e escopo = 1 spec; outros todos intactos.
6. **Analyze-all** e **analyze-role** produzem parecer sem implementar.
7. Pacman-Z §1.1: `needsConfig` → config; skill em falta → skill; sem improvisar de outro repo.
8. Documentação lista matriz: capacidade → tool/subcommand → params → paths → papéis.

### 2.8 Relação com outros itens

- **R-MCP-01 / R-MCP-04:** tools + `workflow` / `slug` / `role` / `scope` no schema.
- **§3 TDD:** feature única e “só testes” usam red→green (green só se houver fase SE).
- **§4 UX flow:** na feature única, UX obrigatório se `needsUiFlow`.
- **§5 `projectType`:** gravado na capacidade **config**.
- **§6 skills de papel:** distintas da **skill de uso do zteam** (§2.2).

---
