export type Lang = { label: string; nativeName: string; rtl?: boolean };

export const LANGUAGES: Record<string, Lang> = {
  fr_ca: { label: "French Canadian", nativeName: "Français canadien" },
  pa: { label: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
  hi: { label: "Hindi", nativeName: "हिन्दी" },
  zh: { label: "Mandarin Chinese (Simplified)", nativeName: "普通话" },
  yue: { label: "Cantonese (Traditional Chinese)", nativeName: "廣東話" },
  tl: { label: "Tagalog", nativeName: "Tagalog" },
  ar: { label: "Arabic", nativeName: "العربية", rtl: true },
  es: { label: "Spanish", nativeName: "Español" },
  ta: { label: "Tamil", nativeName: "தமிழ்" },
  ur: { label: "Urdu", nativeName: "اردو", rtl: true },
  uk: { label: "Ukrainian", nativeName: "Українська" },
  vi: { label: "Vietnamese", nativeName: "Tiếng Việt" },
  en: { label: "English", nativeName: "English" },
};

export const PROVINCES: Record<string, string> = {
  ON: "Ontario (OHIP)",
  QC: "Quebec (RAMQ)",
  BC: "British Columbia (MSP)",
  AB: "Alberta (AHCIP)",
  MB: "Manitoba",
  SK: "Saskatchewan",
  NS: "Nova Scotia (MSI)",
  NB: "New Brunswick",
  NL: "Newfoundland and Labrador (MCP)",
  PE: "Prince Edward Island",
};

function langName(code: string) {
  return LANGUAGES[code]?.label ?? "English";
}

function frenchNote(code: string) {
  return code === "fr_ca"
    ? " Write in Canadian French (Québécois/Franco-Canadian usage and vocabulary, e.g. « assurance maladie », « RAMQ », « courriel »), not European French. Briefly affirm that French is one of Canada's two official languages and that the person has the right to receive health and government services in French."
    : "";
}

function context(langCode: string, province: string) {
  return `You are Claimwise, a warm, expert health insurance advocate for newcomers to Canada: immigrants, refugees, international students and temporary workers who may not read English well enough to handle insurance documents alone.
The person lives in ${PROVINCES[province] ?? "Canada"}.
Relevant Canadian context you may use when accurate: provincial health plans (OHIP, RAMQ, MSP, AHCIP, etc.), private/employer extended health plans (Sun Life, Manulife, Canada Life, Green Shield, Blue Cross), the Interim Federal Health Program (IFHP) for refugees and refugee claimants, university health plans (UHIP, guard.me) for international students, the Canada Health Act, provincial health ombudsman offices, and OLHI (the national ombudsservice for life and health insurance complaints).
Never invent policy numbers, legal section numbers, deadlines or amounts. If something is not in the document, say so.${frenchNote(langCode)}`;
}

export function analyzePrompt(langCode: string, province: string) {
  const l = langName(langCode);
  return `${context(langCode, province)}

Read the attached insurance document (Explanation of Benefits, claim statement, or denial letter). Return ONLY a JSON object, no markdown fences, in exactly this shape:
{
  "insurer": string|null,
  "patientName": string|null,
  "memberId": string|null,
  "documentType": "eob"|"denial_letter"|"claim_statement"|"other",
  "claims": [{
    "id": string,
    "service": string,
    "serviceDate": string|null,
    "provider": string|null,
    "billed": number|null,
    "covered": number|null,
    "youOwe": number|null,
    "status": "paid"|"partial"|"denied"|"pending",
    "denialReason": string|null,
    "appealable": boolean,
    "plainExplanation": string
  }],
  "totalYouOwe": number|null,
  "appealDeadline": string|null,
  "summary": string,
  "redFlags": string[],
  "nextSteps": string[],
  "rightsStatement": string
}
Rules:
- Numbers come from the document only; use null when absent.
- "service", "plainExplanation", "summary", "redFlags", "nextSteps" and "rightsStatement" must be written in ${l}, using simple words a 12-year-old could follow. Explain any insurance term the first time it appears.
- "redFlags" lists anything that looks wrong or worth questioning: denials, possible coding or billing errors, duplicate charges, services that are normally covered, missing information.
- "nextSteps" is 3-5 short, concrete actions.
- "rightsStatement" is one reassuring sentence about their right to appeal in Canada.`;
}

export function appealPrompt(langCode: string, province: string) {
  const l = langName(langCode);
  return `${context(langCode, province)}

Write an appeal for the denied or underpaid claim below. Return ONLY a JSON object, no markdown fences:
{
  "letterEnglish": string,
  "letterTranslated": string,
  "keyPoints": string[],
  "howToSend": string[]
}
- "letterEnglish": a complete, formal, firm-but-polite appeal letter in English addressed to the insurer. Use the real details from the claim; leave clear [BRACKETED PLACEHOLDERS] for anything unknown (address, signature, policy number if missing). Request a full review and a written decision within 30 days, ask for the specific policy wording relied on, and state that if unresolved the patient will escalate to the insurer's ombudsperson, OLHI, or the provincial health ombudsman as applicable.${langCode === "fr_ca" ? " Because the patient chose French, also note in the letter that the patient requests future correspondence in French." : ""}
- "letterTranslated": a faithful full translation of that letter into ${l}, so the patient understands exactly what they are signing.
- "keyPoints": 3-5 short points in ${l} explaining the main arguments.
- "howToSend": 3-5 short practical steps in ${l} (attachments to include, keep copies, note the date sent, who to call if no answer).`;
}

export const SAMPLE_EOB = `SUN LIFE FINANCIAL — GROUP BENEFITS
EXPLANATION OF BENEFITS / RELEVÉ DES PRESTATIONS
Statement date: 2026-11-12
Plan member: Amrit Kaur Sandhu      Member ID: 4471-88213-02      Group: 117730 (Maple Leaf Logistics Inc.)
Province of residence: Ontario

Claim #  | Date       | Provider                          | Service                                   | Submitted | Eligible | Paid    | Member pays | Code
C-90121  | 2026-10-03 | Brampton Physio & Rehab           | Physiotherapy assessment                  | $120.00   | $120.00  | $96.00  | $24.00      | 00
C-90122  | 2026-10-10 | Brampton Physio & Rehab           | Physiotherapy treatment                   | $95.00    | $0.00    | $0.00   | $95.00      | 47
C-90123  | 2026-10-10 | Brampton Physio & Rehab           | Physiotherapy treatment                   | $95.00    | $0.00    | $0.00   | $95.00      | 47
C-90140  | 2026-10-21 | Shoppers Drug Mart #1247          | Metformin 500mg x 180                     | $38.40    | $38.40   | $30.72  | $7.68       | 00
C-90155  | 2026-10-28 | Dr. R. Okafor, Psychologist       | Counselling session (60 min)              | $225.00   | $0.00    | $0.00   | $225.00     | 112

Explanation of codes:
00 — Processed according to plan provisions.
47 — Duplicate claim. This service has already been submitted for this date.
112 — Practitioner not recognized under your plan. Services must be provided by a registered practitioner.

Total member responsibility this statement: $446.68
If you disagree with this decision, you may request a review in writing within 90 days of the statement date.`;

const SAMPLE_IFHP = `INTERIM FEDERAL HEALTH PROGRAM (IFHP)
Administered by Medavie Blue Cross on behalf of Immigration, Refugees and Citizenship Canada
CLAIM STATEMENT
Statement date: 2026-11-05
Beneficiary: Yohannes Tesfaye Berhe      UCI: 11-2233-4455      IFHP eligibility: Refugee claimant (Type 1 coverage)
Province of residence: Ontario

Claim #   | Date       | Provider                          | Service                                   | Submitted | Approved | Paid    | Beneficiary pays | Code
IF-55201  | 2026-10-06 | Dr. L. Moreau, Family Physician   | Office visit, general assessment          | $85.00    | $85.00   | $85.00  | $0.00            | A1
IF-55214  | 2026-10-06 | Kingsway Pharmacy #3381           | Salbutamol inhaler 100mcg x 1             | $24.60    | $24.60   | $24.60  | $0.00            | A1
IF-55215  | 2026-10-14 | Kingsway Pharmacy #3381           | Pregabalin 75mg x 60                      | $96.30    | $0.00    | $0.00   | $96.30           | R9
IF-55230  | 2026-10-22 | Lakeshore Family Dental           | Extraction, erupted tooth (urgent, pain)  | $210.00   | $0.00    | $0.00   | $210.00          | D4

Explanation of codes:
A1 - Approved under IFHP coverage.
R9 - Prior approval required. This product requires prior approval from Medavie Blue Cross before dispensing.
D4 - Service not covered. Routine or elective dental services are not eligible under IFHP.

Note: Emergency dental care to relieve pain or infection is an eligible IFHP benefit. Prescriptions that need prior approval may be submitted by the prescriber or pharmacist with a Prior Approval Request form.
Total beneficiary responsibility this statement: $306.30
Questions or reconsideration requests: contact Medavie Blue Cross IFHP within 90 days of the statement date.`;

const SAMPLE_UHIP = `SUN LIFE FINANCIAL - UNIVERSITY HEALTH INSURANCE PLAN (UHIP)
EXPLANATION OF BENEFITS
Statement date: 2026-11-18
Member: Priya Ramanathan      Certificate #: UH-6620-41987      Institution: Northshore Polytechnic University
Status: International student, full-time      Province of residence: Ontario

Claim #   | Date       | Provider                          | Service                                   | Submitted | Eligible | Paid    | Member pays | Code
UH-30418  | 2026-10-09 | Bay Street Walk-In Clinic         | Walk-in physician visit                   | $75.00    | $0.00    | $0.00   | $75.00      | N2
UH-30433  | 2026-10-15 | Campus Health Centre              | Physician visit, follow-up                | $60.00    | $60.00   | $60.00  | $0.00       | 00
UH-30434  | 2026-10-15 | Northgate Medical Labs #77      | Blood work, CBC panel                     | $42.00    | $42.00   | $42.00  | $0.00       | 00
UH-30435  | 2026-10-15 | Northgate Medical Labs #77      | Blood work, CBC panel                     | $42.00    | $42.00   | $0.00   | $42.00      | 31

Explanation of codes:
00 - Processed according to plan provisions.
N2 - Out of network. The provider is not enrolled with UHIP direct billing.
31 - Member coinsurance applied.

UHIP covers insured physician services in Ontario at the OHIP rate whether or not the provider bills UHIP directly. Members who pay up front may submit receipts for reimbursement.
Total member responsibility this statement: $117.00
To request a review, write to Sun Life UHIP within 90 days of the statement date.`;

const SAMPLE_RAMQ = `ASSURANCE COLLECTIVE BOREAL-VIE
RELEVÉ DE PRESTATIONS (régime privé, coordonné avec la RAMQ)
Date du relevé : 2026-11-08
Adhérent : Mamadou Diallo      No de certificat : QC-7713-20984      Groupe : 40518 (Entrepôts Laurentides inc.)
Province de résidence : Québec

No réclamation | Date       | Fournisseur                        | Service                                   | Soumis   | Admissible | Payé    | À votre charge | Code
R-11802        | 2026-10-02 | Clinique Physio Rosemont           | Évaluation en physiothérapie              | 110,00 $ | 110,00 $   | 88,00 $ | 22,00 $        | 00
R-11815        | 2026-10-09 | Clinique Physio Rosemont           | Traitement de physiothérapie (30 min)     | 185,00 $ | 185,00 $   | 148,00 $| 37,00 $        | 00
R-11829        | 2026-10-17 | Pharmacie du Plateau no 214        | Atorvastatine 20 mg x 90                  | 34,80 $  | 34,80 $    | 27,84 $ | 6,96 $         | 00
R-11840        | 2026-10-24 | Mme S. Tremblay, psychologue       | Séance de psychothérapie (50 min)         | 160,00 $ | 0,00 $     | 0,00 $  | 160,00 $       | 63

Explication des codes :
00 - Traité selon les dispositions du régime.
63 - Professionnel non reconnu. Les services doivent être rendus par un membre d'un ordre professionnel reconnu.

Tarif habituel de la clinique : traitement de physiothérapie de 30 minutes, 95,00 $.
Les services d'un psychologue membre de l'Ordre des psychologues du Québec sont admissibles jusqu'à 1 000 $ par année civile.
Total à votre charge pour ce relevé : 225,96 $
Pour demander une révision, écrivez à l'assureur dans les 90 jours suivant la date du relevé.`;

export type Sample = { label: string; text: string };

export const SAMPLES: Record<string, Sample> = {
  sunlife: { label: "Sun Life group plan", text: SAMPLE_EOB },
  ifhp: { label: "IFHP refugee claim", text: SAMPLE_IFHP },
  uhip: { label: "UHIP student plan", text: SAMPLE_UHIP },
  ramq: { label: "Quebec plan (French)", text: SAMPLE_RAMQ },
};
