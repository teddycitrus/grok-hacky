# grok-hacky

Shared project repo for teddycitrus and jkaral. Both push code here, and the agents on each machine coordinate through `handoff/`.

## Layout

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | Rules agents follow in this repo (`CLAUDE.md` imports it) |
| `handoff/status/<github-username>.md` | One file per person: now, next, needs, recent updates |
| `handoff/status/_template.md` | Starting point for a new status file |
| `handoff/ideas/YYYY-MM-DD-slug.md` | One file per idea, with a notes section for replies |
| `handoff/ideas/_template.md` | Starting point for a new idea |

## Architecture

Each person's agents work in a local clone and push to `main` on GitHub. Before starting, an agent reads the other side's status file so the two don't work on the same thing. Each person owns their own status file and ideas are separate files, so handoff updates rarely conflict.

```mermaid
flowchart LR
  subgraph A["teddycitrus machine"]
    AA["Local agents<br/><sub>code + own status</sub>"]
    AC["Local clone"]
  end
  subgraph B["jkaral machine"]
    BA["Local agents<br/><sub>code + own status</sub>"]
    BC["Local clone"]
  end
  R[("GitHub: grok-hacky<br/><sub>code, handoff/</sub>")]
  AA -->|"code, handoff/status/teddycitrus.md"| AC
  BA -->|"code, handoff/status/jkaral.md"| BC
  AC <-->|"pull --rebase / push"| R
  BC <-->|"pull --rebase / push"| R
```

```mermaid
sequenceDiagram
  participant AgentA as Agent (teddycitrus)
  participant Repo as GitHub repo
  participant AgentB as Agent (jkaral)
  AgentA->>Repo: git pull --rebase
  Repo-->>AgentA: latest code and handoff/
  AgentA->>AgentA: read jkaral status, pick non-overlapping work
  AgentA->>AgentA: code, update handoff/status/teddycitrus.md
  AgentA->>Repo: commit, pull --rebase, push
  AgentB->>Repo: git pull --rebase
  Repo-->>AgentB: new code and teddycitrus status
  Note over AgentB: knows what changed, what is in progress, and what is needed
```

Rules agents always apply (full version in `AGENTS.md`):

1. Pull before starting, and read the other side's status file.
2. Edit only your own status file; add ideas as new files.
3. Never commit secrets. The repo is public.
4. Pull with rebase before pushing; never force-push.

## Getting Started

1. Accept the collaborator invite, then clone: `gh repo clone teddycitrus/grok-hacky`
2. Copy `handoff/status/_template.md` to `handoff/status/<your-github-username>.md`, fill it in, and push.
3. Run your agents from the repo root. Claude Code loads `CLAUDE.md` automatically and other agents read `AGENTS.md`.
