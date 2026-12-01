# Claimwise pitch and demo script

Everything below matches the app as of 2026-11-30. Numbers marked [verify] must be checked before saying them on stage.

## 1. Demo script (2.5 to 3 minutes)

Setup before going on stage: the app is open on a phone (mirrored) and a laptop. Three tabs are pre-loaded: the upload screen, the sample statement analyzed in Arabic, and the same sample analyzed in French Canadian. Live analysis takes a few seconds; the pre-loaded tabs are the fallback.

**0:00 to 0:20. The person.**
"This is Amrit. She moved to Brampton from Punjab two years ago and works at a logistics company. Her job gives her Sun Life benefits. Every few weeks she gets a statement like this one."

**0:20 to 0:40. The statement.**
Show the sample statement text (`SAMPLE_EOB`).
"Claim numbers, eligible amounts, codes 47 and 112. It says she owes $446.68. Most people, in any language, would just pay it. In a second language, you definitely pay it. You probably don't know you can appeal."

**0:40 to 1:00. One photo.**
On the phone: pick a language and Ontario, then tap "Take a photo" (or "Try a sample statement").
"No account, no forms. Pick your language and province, take one photo. The document is read and then thrown away. We never store it."

**1:00 to 1:35. Her language.**
Switch to the Arabic tab.
"Every line is explained in plain language, in Punjabi for Amrit, or any of 13 languages. Here is the same statement in Arabic. Arabic and Urdu read right to left, the whole layout flips, and the buttons and headings are translated too, in 13 languages."
Switch to the French Canadian tab.
"And French Canadian, not France French. French is one of Canada's two official languages, and Claimwise reminds people of their right to services in French."
Point at the colour coding: paid, partly paid, denied.

**1:35 to 2:00. Red flags.**
Scroll to "Possible problems".
"Here's what Amrit would never have caught. Two physio visits on October 10th, both rejected as duplicates, so neither got paid. If one was a duplicate, the other should still be covered, like the assessment a week earlier. And her psychologist session, $225, rejected as 'practitioner not recognized', for a registered psychologist. Both are appealable, and her statement gives her 90 days to ask for a review."

**2:00 to 2:35. Appeal this claim.**
Tap "Appeal this claim" on the psychologist line.
"This is where it stops being a chatbot. One tap, and the agent writes a formal appeal letter in English, addressed to Sun Life, with her member ID and claim number pulled from the document. Beside it is a full translation, so she knows exactly what she is signing. Anything the document doesn't say, like her address, is left as a placeholder. We never make things up."
Show the key points and how-to-send steps.

**2:35 to 2:50. Take it with you.**
Tap "Download PDF" (show "Print" if there is time).
"Download the letter as a PDF, or print it, and send it. A denied claim just became a ready-to-send appeal in about 30 seconds."

**2:50 to 3:00. Close.**
"Claimwise: understand your health insurance and fight unfair denials, in your own language. One photo, one tap, nothing stored."

## 2. Pitch angles by judge

### Shayan Hashemzehi (Datapoint AI: consumer AI, human-in-the-loop data, ML)

- **Consumer AI that does a job, not a chat.** The user never types a prompt. The output is an artifact (a letter, a PDF) that moves money back to them.
- **Human in the loop by design.** The agent drafts; the person reviews the translation, fills placeholders and sends it themselves. We deliberately do not send letters on anyone's behalf.
- **Zero-effort onboarding.** No account, no forms beyond language and province. One photo in, plain-language answer out.
- **Grounded output.** Amounts, dates and codes come from the document; unknowns become `[PLACEHOLDERS]`. Easy to check by comparing the explanation line by line with the statement.

### Addo Smajic (Source Network / DefraDB: decentralized data, agentic AI at the edge)

- **An agent that takes action.** It reads, reasons about which lines are wrong, and produces the appeal. The appeal is the action.
- **Privacy by architecture, not policy.** No database, no file storage, no auth. The document goes from the browser to the API route to the model and is never saved. Results live only in the browser session.
- **The user keeps the data.** The letter is downloaded to their device as a PDF or text file. Nothing to leak because nothing is kept.
- **Path to the edge.** A natural next step is running document reading closer to the user, on device, so the photo never leaves the phone. (Roadmap, not built.)

### Both judges: Canadian identity

- Built for Canada: provincial plans (OHIP, RAMQ, MSP, AHCIP), private and employer plans (Sun Life, Manulife, Canada Life, Green Shield, Blue Cross), IFHP for refugees, UHIP and guard.me for students, OLHI and provincial ombudsmen for escalation.
- French Canadian wording, and the app affirms the right to health and government services in French.
- 13 languages chosen for large Canadian newcomer communities: French Canadian, Punjabi, Hindi, Mandarin, Cantonese, Tagalog, Arabic, Spanish, Tamil, Urdu, Ukrainian, Vietnamese, English.

## 3. Likely judge questions

**How do you stop it from hallucinating amounts or policy rules?**
The prompts require every amount, date, code and deadline to come from the document. Anything missing becomes a `[PLACEHOLDER]` in the letter instead of a guess. The output is structured JSON per claim line, so it can be checked line by line against the statement. The translation sits beside the English letter so the user can see what it says.

**Is this legal advice?**
No. The upload screen says Claimwise gives guidance, not legal advice. It explains the statement and drafts a review request, which the insurer's own statement invites ("you may request a review in writing within 90 days"). The user decides whether to send it.

**What does a document cost to process?**
One analysis call plus one appeal call per denied line. We are moving to Mistral (Mistral OCR to read photos and PDFs, GLM 5.3 for reasoning). Cost per document: [verify, measure on the sample before demo day]. Do not quote a number until it is measured.

**What happens to my document?**
It is sent to the API, read by the model, and not stored. No database, no accounts, no file storage. Results exist only in the browser tab until it is closed. [verify the model provider's data retention terms for the Mistral API before claiming zero retention on their side.]

**Which model do you use?**
Moving to Mistral: Mistral OCR for reading photos and PDFs, GLM 5.3 for reasoning, translation and letter writing. One model call handles explanation and translation; there is no separate translation API.

**Why would someone trust an AI with this?**
It never acts without them. It explains, flags, and drafts; the person reads the translation and sends the letter themselves.

**What's next?**
More sample statements (IFHP refugee claim, UHIP student denial, a RAMQ statement in French), streaming so results appear progressively, and working with newcomer settlement agencies to put it in front of people. Non-goals for now: accounts, storing documents, sending letters for the user, US or EU insurance.

**How big is the problem?**
Do not cite a figure unless it is sourced. If needed: number of newcomers arriving in Canada per year [verify, IRCC], share of claims denied or appealed successfully [verify].

## 4. Demo-day checklist

- [ ] Deployed URL works on venue wifi and on phone data; URL written down and in a QR code.
- [ ] Backup screen recording of the full flow (sample, Arabic, French Canadian, Appeal this claim, Download PDF) saved locally, not only in the cloud.
- [ ] Sample flow tested end to end in 3 languages: Arabic (RTL), French Canadian, Punjabi.
- [ ] Both red flags appear in each run: the two same-day physio visits (code 47) and the psychologist (code 112).
- [ ] "Appeal this claim" letter has member ID and claim number filled in, placeholders where info is missing.
- [ ] Download PDF and Print both work on the demo device.
- [ ] Phone charged, screen mirroring tested, do-not-disturb on, brightness up, font size large enough to read from the back.
- [ ] Pre-loaded tabs for Arabic and French Canadian results in case live calls are slow.
- [ ] API key set on the deployment and enough credit for rehearsals plus the demo.
- [ ] Every [verify] item above checked or cut from the script.
- [ ] Script rehearsed under 3 minutes at least twice.
