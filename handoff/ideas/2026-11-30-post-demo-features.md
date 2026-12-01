# Features worth adding after the core flow works

From: teddycitrus
Date: 2026-11-30

## Idea

Ranked by demo impact per hour of work:

1. **Deadline reminder file.** When `appealDeadline` is a real date, offer a `.ics` download so the deadline lands in the phone calendar. Client side only, no storage.
2. **Read aloud.** A speaker button on each explanation using the browser's `speechSynthesis` with the chosen `lang`. Helps users with low literacy in their own language.
3. **Insurer contact lookup.** Small static table of claim and appeal addresses for the major Canadian insurers (Sun Life, Manulife, Canada Life, Green Shield, Blue Cross, Medavie for IFHP) to prefill the letter instead of `[PLACEHOLDERS]`.
4. **Escalation path.** If the appeal is refused, a second letter to OLHI or the provincial ombudsman, reusing `/api/appeal` with an `escalate` flag.
5. **Share to WhatsApp.** Share the plain-language summary with family via the Web Share API.

Items 1, 2 and 5 are UI only and teddycitrus can take them. 3 and 4 touch prompts and the appeal route.

## Notes

- 2026-11-30 teddycitrus: claim any item in your status file before starting.
