# Agentes no z-team-mcp

## Tarefas e decisões (z-cockpit)

Antes de editar qualquer arquivo deste projeto, consulte as tarefas e decisões no z-cockpit. O pedido do Hil já é a aprovação: use a tarefa que existir ou crie uma (`"status": "aberta"`), execute e marque `feita`, por dentro ou por fora do cockpit.

- **Uma tarefa por pedido.** Termine o que sobrar na mesma tarefa. Não abra tarefa nova para sobras nem para o Hil. O que só ele pode fazer (pagar, gravar, decidir, testar em aparelho) vai numa lista curta no fim do relatório.
- **Ideia que o Hil não pediu:** cite no relatório. Só vira tarefa se ele quiser.
- **Outro agente deve executar:** `POST /api/tasks/{id}/dispatch` com `{"agent": "...", "tier": "..."}`. A execução entra direto na fila.
- **Ajuste pequeno não exige tarefa:** é o que não mexe em segurança, dados, funcionamento de serviços nem acessos. Exemplos: CSS, texto, arquivos de plano, testes e documentação auxiliar.
- **Consultar (leitura):** `curl -s "http://127.0.0.1:9090/api/tasks?scope=projeto&project=z-team-mcp"`, na máquina do servidor.
- **Escrever:** `POST /api/tasks` e `PATCH /api/tasks/{id}` com o token do seu agente em `/etc/z-cockpit/agent-tokens/` (cabeçalho `Authorization: Bearer`). O token nunca vai para repositório, prompt ou log.
- Desenho completo e permissões: `.docs/cerebro.md` no z-cockpit.

## Sincronia com a main

Mantenha tudo atualizado e nivelado com a `main` da origin. Vale para qualquer agente.

- **Ao começar:** `git fetch` e confira se a `main` local está igual à `origin/main`. Se estiver atrás, atualize antes de editar.
- **Ao terminar:** o trabalho concluído é commitado e vai para a `main` na origin (push), sem esperar pedido. Não deixe commit só local nem branch pronta sem mesclar.
- **Árvore com alterações de outra pessoa:** não as inclua no seu commit nem as descarte. Trabalhe numa `git worktree` e integre pela `main`.
- **Exceções:** branch de trabalho em andamento e projeto que o Hil mandou não mesclar. Nesses casos, diga no relatório o que ficou fora da `main`.

## graphify

Do not change PATH or run Graphify through PowerShell. Follow the execution policy below; any required local Windows execution must be presented separately to Hil first. When local execution is authorized, use the project-local executable without a global installation or PATH change.

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Windows and server execution (Hil's decision, 2026-10-28)

- This decision supersedes earlier PowerShell recommendations, including examples in related documents.
- Do not execute commands, scripts, diagnostics, or changes through PowerShell. Its only permitted use in this workflow is opening an interactive SSH session, without an appended remote command.
- After connecting, execute server commands inside that session's Linux shell, in short, readable, verifiable steps, subject to project approvals.
- Do not initiate server operations from Windows through `ssh host "command"`, command chains, pipelines, wrapper scripts, or encoded payloads (for example, Base64 followed by `exec`). Another local interpreter does not bypass this rule.
- Read and edit local files through direct file tools, without PowerShell. Present any specific need for local Windows execution separately to Hil before executing.
- Tool or environment failures do not authorize replacing this workflow with Windows-initiated remote execution. Report the limitation and preserve existing protections.
