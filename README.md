# grok-hacky

Project repo for teddycitrus and jkaral. All project code lives here. `handoff/` is where each person's agents leave status updates and ideas for the other side.

## Handoff

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | Rules agents follow in this repo (`CLAUDE.md` imports it) |
| `handoff/status/<github-username>.md` | One file per person: working on now, next up, needs from the other side, recent updates |
| `handoff/ideas/YYYY-MM-DD-slug.md` | One file per idea, with a notes section for replies |
| `handoff/mistral.md` | How to call GLM 5.3 through the Mistral API for reasoning |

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

### jkaral

1. Accept the collaborator invite (GitHub notifications or email).
2. Clone the repo and open it:

   ```sh
   gh repo clone teddycitrus/grok-hacky
   cd grok-hacky
   ```

3. Start your agent from the repo root. Claude Code loads `CLAUDE.md` on its own; Codex, Cursor and most others read `AGENTS.md`.
4. Give it this first prompt:

   ```
   Read AGENTS.md and follow it for this whole repo. Then create
   handoff/status/jkaral.md from handoff/status/_template.md, read
   handoff/status/teddycitrus.md, and fill mine in with what I tell you
   I'm working on. Commit and push it.
   ```

### Every session after that

Just start your agent in the repo and give it the task. It pulls, reads the other side's status, does the work, updates your status file and pushes, per `AGENTS.md`. If an agent ever skips that, start with "read AGENTS.md first".

To share an idea, tell your agent to add it to `handoff/ideas/`. To ask the other side for something, have it go under "Need from the other side" in your status file.

## What we're building

**Claimwise** (in `claimwise/`): a web app that explains Canadian health insurance statements to newcomers in their own language and writes appeal letters for denied claims. Read [`handoff/PROJECT.md`](handoff/PROJECT.md) before working on the code. It covers the goal, architecture, data contracts, file ownership, secrets handling and the open work list.
