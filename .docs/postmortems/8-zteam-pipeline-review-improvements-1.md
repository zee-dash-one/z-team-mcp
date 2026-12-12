---
id: z-team-mcp.8-zteam-pipeline-review-improvements-1
title: "Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 1)"
summary: "Parte 1 de Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade): 0. Resumo do diagnóstico; 1. Melhorias derivadas do review (acionáveis)."
kind: reference
tags: [z-team-mcp, 8, zteam, pipeline, review, improvements]
status: stable
updated: 2026-10-13
parent: z-team-mcp.8-zteam-pipeline-review-improvements
---

# Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 1)

## Contexto

Parte 1 de 5 de [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade)](8-zteam-pipeline-review-improvements.md). Seções: 0. Resumo do diagnóstico; 1. Melhorias derivadas do review (acionáveis).

## 0. Resumo do diagnóstico

| Camada | Causa-raiz dominante |
|--------|----------------------|
| Orquestração / MCP | *(largamente resolvido)* — alinhar schema/docs em drift residual; multi-host Copilot/OpenCode em aberto |
| Produto / qualidade | SE implementou CSS/`[hidden]` incorreto; QA não cobriu screen-flow; SA/UX/TA deixaram DoD testável fraco — **ainda** relevante para gates e smoke fixture §8 |
| Processo | TDD red→green **shipped**; UX `## Flow & states` nos prompts; skills por `projectType` via H4 — validar conteúdo em [todo-skills](../todo-skills.md) |
| Modularidade | Fatias `docs` / `feature` / `tests` / `analyze` + setup **shipped**; allowlists de write por capacidade **parcial** (§8) |

ROI em seis frentes: (1) alinhar MCP/skill/config, (2) **capacidades isoladas** (setup + fatias de trabalho), (3) **TDD**, (4) **UI/UX dono de fluxos**, (5) **tipo de projeto + skills por agente/fase**, (6) **Skills/config por host LLM** (Cursor → Copilot → OpenCode).

```mermaid
flowchart LR
  detect[Detect projectType] --> skills[Select agent phase skills]
  skills --> qaRed[QA TDD red]
  qaRed --> seGreen[SE implement green]
  seGreen --> qaVerify[QA verify]
  uxFlow[UX per feature flow] --> qaRed
  uxFlow --> seGreen
```

---

## 1. Melhorias derivadas do review (acionáveis)

Cada item: ID · severidade · onde · critério de aceite. Referências § do review entre parênteses.

### 1.1 MCP surface e schema

| ID | Sev. | Melhoria | Onde | Critério de aceite |
|----|------|----------|------|--------------------|
| R-MCP-01 | Alta | Re-expor `get_zteam_config` / `write_zteam_config` **ou** atualizar skill/README/regra Cursor para o surface real (só `run_development_pipeline` + `mcp_auth`) | MCP server + `.cursor/skills/zteam/SKILL.md` (`../../.cursor/skills/zteam/SKILL.md`) + `.zteam/README.MD` (`../../.zteam/README.MD`) | Agent consegue gate canônico sem improvisar `.zteam/config.json` de outro repo (§1.1, §2.1) |
| R-MCP-02 | Média | Publicar no `inputSchema` os campos que o servidor valida: `workspaceRoot` (obrigatório), `workflow`, `slug` / `scope`, etc. | Tool descriptor `run_development_pipeline` | GetDynamicTools lista os mesmos campos que a validação exige; zero `-32602` em primeira chamada “pela skill” (§1.2) |
| R-MCP-03 | Média | Atualizar description da tool: dual runtime (cursor Task vs 9router LangGraph); remover/condicionar “Do not use Cursor Task” quando `delegated === true` | MCP description + skill | Description e playbook não se contradizem (§1.4, §3.4) |
| R-MCP-04 | Média | Alinhar `docsOnly` vs `workflow` (`full` \| `docs` \| `feature` \| `punch` \| `fix` \| `resume` \| fatias §2) no schema publicado | Schema + docs | Modes da skill mapeados e documentados no schema (§3.5) |

### 1.2 Runtime, config e defaults

| ID | Sev. | Melhoria | Onde | Critério de aceite |
|----|------|----------|------|--------------------|
| R-CFG-01 | Alta | Template oficial de `.zteam/config.json` com **todos** os primaries atuais: SA, TA, **uiUxDesigner**, SE, QA (+ fallbacks / maxTokens) | Bootstrap / `@zteam/config` / exemplos README | Copiar template nunca omite UX (§1.3, §3.2) |
| R-CFG-02 | Alta | Papel novo ausente no config: **não** injetar default 9router silenciosamente se o resto é `inherit` — falhar `needsConfig` / `missing_role` **ou** herdar a mesma família do config existente | Resolução de models | Impossível obter `mixed_runtime` só por primary UX omitido (§1.3, §3.2) |
| R-CFG-03 | Média | Em `mixed_runtime` / missing role: `resumeHint` com **snippet de config sugerido** (primaries homogeneizados) | Erro MCP | Agent corrige em um passo (§5 médio prazo) |
| R-CFG-04 | Baixa–média | Preferir `workspaceRoot` explícito; não confiar em `WORKSPACE_ROOT` sticky | MCP + skill | Artefactos sempre no `appRoot` do workspace Cursor (§3.3) |

### 1.3 Documentação e skill

| ID | Sev. | Melhoria | Onde | Critério de aceite |
|----|------|----------|------|--------------------|
| R-DOC-01 | Média | Exemplos e `@zteam/models` listam **uiUxDesigner** como primary obrigatório | Skill, `.zteam/README.MD`, regras Cursor | Docs = runtime (§1.3, §2.3) |
| R-DOC-02 | Média | Checklist pós-run: config homogênea; se cursor, playbook stage a stage; artefactos no `appRoot`; testes/build | Skill / README | Repete §5 verificação do review |
| R-DOC-03 | Baixa | Não bootstrapar README/skill de projeto irmão sem diff de roles | Processo / bootstrap | Evita config incompleta tipo mypokecards → pacman-z (§2.3) |

### 1.4 Gates de qualidade (falso verde / screen-flow)

| ID | Sev. | Melhoria | Onde | Critério de aceite |
|----|------|----------|------|--------------------|
| R-QA-01 | Crítica | QA **não** pode fechar stage se existe spec marcada `[x]` (ex. `screens-flow`) sem testes que cubram seus ACs (incl. DOM/overlays quando aplicável) | Playbook / `qaEngineer` / verify | Caso Pacman-Z §8: suite sem `PlayScreen` / router / busy-pause = FAIL de pipeline |
| R-SE-01 | Crítica | SE **não** marca `[x]` em specs de fluxo de tela sem checklist mínimo (ex.: Title→Play limpo; Esc pause; Resume; busy cleared) | SE + `verifyDelivery` / DoD | `screens-flow` não fecha só com “hook exists” (§8.3–8.4) |
| R-SPEC-01 | Alta | Endurecer DoD de screen-flow: no máximo um overlay modal visível; busy never stuck após maze/validação; exclusão mútua loading ⊥ pause ⊥ playing | SA specs + UX enrich | Contrato testável; DoD “hook exists” proibido como suficiente (§8.2–8.4) |
| R-SPEC-02 | Média | Testes de transição SF-1…SF-N **bloqueantes** no backlog (não “light”) | SA todo + specs | Todo lista testes de fluxo como critério de done |
| R-TA-01 | Média | TA fixa padrão DOM seguro: não combinar `display: flex` fixo com toggle só via `[hidden]`; ou state machine de chrome (`'play' \| 'play-paused' \| …`) | `technologies.md` / enrich TA | Spec TA impede a causa CSS do §8.2 |
| R-PB-01 | Média | Playbook cursor: papel UX com subagent dedicado (não `generalPurpose`); path absoluto `appRoot` reforçado uma vez | Delegation playbook | Menos fricção §2.2 |
| R-PB-02 | Baixa | Reduzir repetição da `userIdea` inteira em cada stage (resumo + ponteiros a artefactos) | Playbook prompts | Menos ruído/custo de contexto (§2.2) |

### 1.5 Gaps de produto observados (secundários)

| ID | Sev. | Melhoria | Nota |
|----|------|----------|------|
| R-PROD-01 | Baixa–média | Cobertura de property tests / seeds; playtest de AI/túnel | Relatados por SE/QA no Pacman-Z; não bloquearam “ok” — com TDD + tipo `webgame` passam a gates tipados (§2.4) |
| R-PROD-02 | Fora de escopo zteam | Naming próximo a marca (Pacman-Z) | Decisão de produto do app; monitorar em distribuição pública (§3.6) |

---
