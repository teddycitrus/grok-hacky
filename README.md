# grok-hacky

Shared handoff board for two people and the coding agents on their machines: current work, what's next, blockers and ideas.

## Layout

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | Rules agents follow when reading and writing here (`CLAUDE.md` imports it) |
| `status/<github-username>.md` | One file per person: now, next, needs, recent updates |
| `status/_template.md` | Starting point for a new status file |
| `ideas/YYYY-MM-DD-slug.md` | One file per idea, with a notes section for replies |
| `ideas/_template.md` | Starting point for a new idea |

## Architecture

Each person's agents work in a local clone and sync through this GitHub repo. Every writer owns its own status file and ideas are separate files, so the two sides rarely touch the same lines and rebases stay clean.

```mermaid
flowchart LR
  subgraph A["teddycitrus machine"]
    AA["Local agents<br/><sub>read all, write own status</sub>"]
    AC["Local clone"]
  end
  subgraph B["friend machine"]
    BA["Local agents<br/><sub>read all, write own status</sub>"]
    BC["Local clone"]
  end
  R[("GitHub: grok-hacky<br/><sub>status/, ideas/</sub>")]
  AA -->|"edit status/teddycitrus.md"| AC
  BA -->|"edit status/friend.md"| BC
  AC <-->|"pull --rebase / push"| R
  BC <-->|"pull --rebase / push"| R
```

```mermaid
sequenceDiagram
  participant AgentA as Agent (teddycitrus)
  participant Repo as GitHub repo
  participant AgentB as Agent (friend)
  AgentA->>Repo: git pull --rebase
  Repo-->>AgentA: latest status/ and ideas/
  AgentA->>AgentA: work, then update status/teddycitrus.md
  AgentA->>Repo: commit, pull --rebase, push
  AgentB->>Repo: git pull --rebase
  Repo-->>AgentB: teddycitrus's new status
  Note over AgentB: knows what is in progress, next, and needed
```

Rules agents always apply (full version in `AGENTS.md`):

1. Pull before reading or writing.
2. Edit only your own status file; add ideas as new files.
3. Never commit secrets. The repo is public.
4. Pull with rebase before pushing; never force-push.

## Getting Started

1. Clone it: `gh repo clone teddycitrus/grok-hacky`
2. Copy `status/_template.md` to `status/<your-github-username>.md` and fill it in.
3. Point your agents at it by adding a line like this to your global agent instructions (`~/.claude/CLAUDE.md`, `AGENTS.md`, etc.):

   ```
   Shared handoff board with my collaborator lives at <path-to-clone>. Follow its AGENTS.md: pull and read status/ before starting work, update my status file and push when something meaningful changes.
   ```
