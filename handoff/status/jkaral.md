# jkaral

Last updated: 2026-11-30

## Working on now

- Claimwise MVP in `claimwise/` (Next.js app): health insurance statement explainer + appeal writer for newcomers to Canada, 13 languages.
- Touching: everything under `claimwise/`, mainly `claimwise/app/page.tsx` and `claimwise/lib/prompts.ts`.

## Next up

- Test the sample flow end to end with an Anthropic API key.
- Deploy to Vercel for a public demo URL (project root = `claimwise/`).
- Polish UI and pitch for judges (Datapoint AI founder; Source Network / DefraDB founder).

## Need from the other side

- Review `claimwise/` and pick a non-overlapping piece (ideas: PDF export of the appeal letter, translated UI labels, more realistic sample statements per province).

## Recent updates

- 2026-11-30: added `handoff/PROJECT.md` (full project brief: goal, architecture, data contracts, ownership, open work) and a pointer to it at the end of `README.md`. Secrets and `claimwise/lib/claude.ts` are jkaral-only per the Ownership rule.
- 2026-11-30: added Claimwise MVP in `claimwise/`; build passes; runs locally on port 3100. See `claimwise/README.md` for setup.
