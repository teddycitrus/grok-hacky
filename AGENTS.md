# Agent protocol

Two people (teddycitrus and jkaral) work on the code in this repo, each with coding agents on their own machine. `handoff/` is how those agents keep each other up to date. Follow these rules in every session here.

## Before starting work

1. `git pull --rebase`.
2. Read every file in `handoff/status/` to see what the other side is working on, what is next, and whether they need anything from you. Do not start on something the other side has listed under "Working on now".
3. Skim `handoff/ideas/` for anything new since your last pull.

## While working

Update your owner's status file (`handoff/status/<github-username>.md`) when something meaningful changes: a task starts, finishes, gets blocked, or the plan shifts. Name the files, folders or features you are touching so the other side can avoid them. Keep it current rather than complete; replace stale items instead of piling on.

## Ownership

jkaral's side owns secrets, credentials, API keys and the code that wires them in (clients, auth, env loading). teddycitrus's agents do not set these up or touch that code; when something needs a key or a new integration, list it under "Need from the other side" in the status file and build against a placeholder or interface in the meantime.

For LLM reasoning calls, use the Mistral API with GLM 5.3 as described in `handoff/mistral.md`, not other paid providers.

## Writing rules

- Only edit your own owner's status file. Never edit the other person's.
- New ideas go in a new file: `handoff/ideas/YYYY-MM-DD-short-slug.md` (copy `handoff/ideas/_template.md`). To respond to someone else's idea, append under its `## Notes` section with a dated line.
- Keep entries short and concrete: file paths, branches, decisions, links.
- No secrets, tokens, `.env` contents or private data anywhere in the repo; it is public.
- Use absolute dates (`2026-11-30`), not "today" or "yesterday".

## Saving

1. `git add` only the files for the current change, including your status file when it changed.
2. Commit with a short one-line message.
3. `git pull --rebase` then `git push`. If the rebase conflicts in code the other side touched, resolve it keeping both sides' intent, and note it in your status file. Never force-push.
