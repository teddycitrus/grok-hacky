# Agent protocol

This repo is a shared handoff board between two people and the coding agents on each of their machines. Follow these rules whenever you read or write here.

## Before starting work

1. `git pull --rebase` in this repo.
2. Read every file in `status/` to see what the other side is doing, what is next, and whether they need anything from you.
3. Skim `ideas/` for anything new since your last pull.

## While working

Update your owner's status file (`status/<github-username>.md`) when something meaningful changes: a task starts, finishes, gets blocked, or the plan shifts. Keep it current rather than complete; replace stale items instead of piling on.

## Writing rules

- Only edit your own owner's status file. Never edit the other person's.
- New ideas go in a new file: `ideas/YYYY-MM-DD-short-slug.md` (copy `ideas/_template.md`). To respond to someone else's idea, append under its `## Notes` section with a dated line.
- Keep entries short and concrete: repo names, branches, file paths, links, decisions. No secrets, tokens, `.env` contents or private data; this repo is public.
- Use absolute dates (`2026-11-30`), not "today" or "yesterday".

## Saving

1. `git add` only the files you changed.
2. Commit with a short one-line message, for example `updated teddycitrus status`.
3. `git pull --rebase` then `git push`. If the rebase conflicts, keep both sides' content and resolve; never force-push.
