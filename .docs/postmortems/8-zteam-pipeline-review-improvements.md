---
id: z-team-mcp.8-zteam-pipeline-review-improvements
title: "Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade)"
summary: "Status: partially implemented (atualizado 2026-03) — grande parte do harness entregue; itens abertos em §8 e multi-host em §11."
kind: index
tags: [z-team-mcp, 8, zteam, pipeline, review, improvements]
status: stable
updated: 2026-10-13
parent: z-team-mcp
---

# Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade)

## Contexto

> **Status: partially implemented** (atualizado 2026-03) — grande parte do harness entregue; itens abertos em **§8** e multi-host em **§11**. Skills: [`.docs/todo-skills.md`](../todo-skills.md).

**Origem:** review full Pacman-Z (runtime cursor + Task, falso verde em `screens-flow`). Planos harness anteriores (P0 bootstrap, verify, hygiene) foram removidos do repo após shipping em `src/`.

**Princípio:** `ok: true` + suite verde **não** equivalem a Definition of Done. O Pacman-Z fechou 36/36 testes e ainda assim entregou fluxo Title→Play quebrado (overlays `PAUSED` + `Generating maze…` simultâneos) — **falso verde** face a DoD de `screens-flow`.

**Entregue (ver também README — Modes/workflows (`../../README.md#modes--workflows`)):** MCP `get_zteam_config` / `write_zteam_config` / `ensure_zteam_setup`; workflows `full` \| `docs` \| `feature` \| `punch` \| `fix` \| `resume` \| `tests` \| `analyze` com `slug` / `role` / `scope`; TDD `qaTddRed → SE → qaVerify`; `resolveSkill` + pilots em `.zteam/skills/roles/`.

---

## Partes

| Parte | Quando ler |
| --- | --- |
| [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 1)](8-zteam-pipeline-review-improvements-1.md) | 0. Resumo do diagnóstico; 1. Melhorias derivadas do review (acionáveis) |
| [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 2)](8-zteam-pipeline-review-improvements-2.md) | 2. Capacidades isoladas do orquestrador |
| [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 3)](8-zteam-pipeline-review-improvements-3.md) | 3. TDD — testes primeiro, código depois; 4. UI/UX dono do fluxo por funcionalidade; 5. Estratégia de tipo de projeto |
| [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 4)](8-zteam-pipeline-review-improvements-4.md) | 6. Skills por agente × fase × tipo de projeto; 7. Priorização sugerida (execução futura); 8. Checklist de verificação (quando implementado); 9. Fora de escopo deste documento |
| [Plano de melhorias zTeam — review Pacman-Z (pipeline + qualidade) (parte 5)](8-zteam-pipeline-review-improvements-5.md) | 10. Conclusão; 11. Multi-host LLM — Skills e configuração por IDE; 12. Matriz das 9 Camadas (System Design + AI Stack) |
