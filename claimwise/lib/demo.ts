// Built-in results for the Sun Life sample statement. Used when there is no MISTRAL_API_KEY,
// when the API call fails, or when DEMO_MODE=1, so the live demo never depends on the network.

type Text = { en: string; fr_ca: string; ar: string };
type L = keyof Text;

const pick = (t: Text, lang: string) => t[(lang in t ? lang : "en") as L];

const CLAIMS = [
  {
    id: "C-90121", serviceDate: "2026-10-03", provider: "Brampton Physio & Rehab", billed: 120, covered: 96, youOwe: 24,
    status: "partial", denialReason: null, appealable: false,
    service: { en: "Physiotherapy assessment", fr_ca: "Évaluation en physiothérapie", ar: "تقييم العلاج الطبيعي" },
    plain: {
      en: "Your first physio visit. Your plan paid 80% ($96). You pay the other 20% ($24). This is normal for your plan.",
      fr_ca: "Votre première visite en physiothérapie. Votre régime a payé 80 % (96 $). Vous payez les 20 % restants (24 $). C'est normal pour votre régime.",
      ar: "زيارتك الأولى للعلاج الطبيعي. دفع تأمينك 80٪ (96 دولارًا). تدفع أنت الـ20٪ الباقية (24 دولارًا). هذا طبيعي في خطتك.",
    },
  },
  {
    id: "C-90122", serviceDate: "2026-10-10", provider: "Brampton Physio & Rehab", billed: 95, covered: 0, youOwe: 95,
    status: "denied", denialReason: "Code 47: duplicate claim", appealable: true,
    service: { en: "Physiotherapy treatment", fr_ca: "Traitement de physiothérapie", ar: "جلسة علاج طبيعي" },
    plain: {
      en: "Denied as a \"duplicate\". But this is one of two separate claims for the same day, and both were denied. At least one visit should have been paid.",
      fr_ca: "Refusé comme « doublon ». Mais c'est l'une de deux réclamations pour la même journée, et les deux ont été refusées. Au moins une visite aurait dû être payée.",
      ar: "رُفضت بحجة أنها \"مكررة\". لكنها واحدة من مطالبتين في اليوم نفسه، ورُفضت الاثنتان. كان يجب دفع زيارة واحدة على الأقل.",
    },
  },
  {
    id: "C-90123", serviceDate: "2026-10-10", provider: "Brampton Physio & Rehab", billed: 95, covered: 0, youOwe: 95,
    status: "denied", denialReason: "Code 47: duplicate claim", appealable: true,
    service: { en: "Physiotherapy treatment", fr_ca: "Traitement de physiothérapie", ar: "جلسة علاج طبيعي" },
    plain: {
      en: "The second claim for October 10, also denied as a \"duplicate\". A duplicate means one copy should be paid, not neither.",
      fr_ca: "La deuxième réclamation du 10 octobre, aussi refusée comme « doublon ». Un doublon veut dire qu'une copie doit être payée, pas aucune.",
      ar: "المطالبة الثانية بتاريخ 10 أكتوبر، رُفضت أيضًا بحجة أنها \"مكررة\". التكرار يعني دفع نسخة واحدة، لا رفض الاثنتين.",
    },
  },
  {
    id: "C-90140", serviceDate: "2026-10-21", provider: "Shoppers Drug Mart #1247", billed: 38.4, covered: 30.72, youOwe: 7.68,
    status: "partial", denialReason: null, appealable: false,
    service: { en: "Metformin 500mg (180 tablets)", fr_ca: "Metformine 500 mg (180 comprimés)", ar: "ميتفورمين 500 ملغ (180 قرصًا)" },
    plain: {
      en: "Your diabetes medicine. Your plan paid 80%. You pay $7.68. This looks correct.",
      fr_ca: "Votre médicament pour le diabète. Votre régime a payé 80 %. Vous payez 7,68 $. Cela semble correct.",
      ar: "دواء السكري الخاص بك. دفع تأمينك 80٪. تدفع أنت 7.68 دولارات. يبدو هذا صحيحًا.",
    },
  },
  {
    id: "C-90155", serviceDate: "2026-10-28", provider: "Dr. R. Okafor, Psychologist", billed: 225, covered: 0, youOwe: 225,
    status: "denied", denialReason: "Code 112: practitioner not recognized", appealable: true,
    service: { en: "Counselling session (60 min)", fr_ca: "Séance de counseling (60 min)", ar: "جلسة إرشاد نفسي (60 دقيقة)" },
    plain: {
      en: "Denied because the insurer says the provider is \"not recognized\". Dr. Okafor is listed as a psychologist, and registered psychologists are usually covered. Ask for this to be reviewed.",
      fr_ca: "Refusé parce que l'assureur dit que le professionnel n'est « pas reconnu ». La Dre Okafor est indiquée comme psychologue, et les psychologues membres d'un ordre sont habituellement couverts. Demandez une révision.",
      ar: "رُفضت لأن شركة التأمين تقول إن مقدم الخدمة \"غير معترف به\". الدكتورة أوكافور مسجلة كأخصائية نفسية، وعادة ما يغطي التأمين الأخصائيين النفسيين المسجلين. اطلب مراجعة.",
    },
  },
];

const TEXT = {
  summary: {
    en: "This statement covers 5 claims from October. Two were paid normally. Three were denied, and you are asked to pay $446.68. Two of the denials look like mistakes, worth $320.",
    fr_ca: "Ce relevé couvre 5 réclamations d'octobre. Deux ont été payées normalement. Trois ont été refusées, et on vous demande de payer 446,68 $. Deux des refus semblent être des erreurs, d'une valeur de 320 $.",
    ar: "يغطي هذا الكشف 5 مطالبات من شهر أكتوبر. دُفعت اثنتان بشكل طبيعي. ورُفضت ثلاث، ويُطلب منك دفع 446.68 دولارًا. يبدو أن اثنين من الرفض أخطاء بقيمة 320 دولارًا.",
  },
  deadline: {
    en: "Request a review in writing by February 10, 2027 (90 days from November 12, 2026).",
    fr_ca: "Demandez une révision par écrit d'ici le 10 février 2027 (90 jours après le 12 novembre 2026).",
    ar: "اطلب المراجعة كتابيًا قبل 10 فبراير 2027 (90 يومًا من 12 نوفمبر 2026).",
  },
  redFlags: [
    {
      en: "Both physio claims on October 10 were denied as duplicates. If it was billed twice by mistake, one should still be paid. If you had two sessions, both should be.",
      fr_ca: "Les deux réclamations de physiothérapie du 10 octobre ont été refusées comme doublons. Si c'est une erreur de facturation, une doit quand même être payée. Si vous avez eu deux séances, les deux doivent l'être.",
      ar: "رُفضت مطالبتا العلاج الطبيعي في 10 أكتوبر بحجة التكرار. إذا كان الأمر خطأ في الفوترة، يجب دفع واحدة على الأقل. وإذا حضرت جلستين، يجب دفع الاثنتين.",
    },
    {
      en: "The psychologist was denied as \"not recognized\", but registered psychologists are normally covered by group plans in Ontario.",
      fr_ca: "La psychologue a été refusée comme « non reconnue », mais les psychologues membres d'un ordre sont normalement couverts par les régimes collectifs en Ontario.",
      ar: "رُفضت الأخصائية النفسية بحجة أنها \"غير معترف بها\"، مع أن الأخصائيين النفسيين المسجلين مشمولون عادة بخطط التأمين الجماعية في أونتاريو.",
    },
  ],
  nextSteps: [
    {
      en: "Ask Brampton Physio & Rehab for a receipt showing what happened on October 10.",
      fr_ca: "Demandez à Brampton Physio & Rehab un reçu indiquant ce qui s'est passé le 10 octobre.",
      ar: "اطلب من عيادة Brampton Physio & Rehab إيصالًا يوضح ما حدث في 10 أكتوبر.",
    },
    {
      en: "Ask Dr. Okafor for their registration number with the College of Psychologists of Ontario.",
      fr_ca: "Demandez à la Dre Okafor son numéro d'inscription à l'Ordre des psychologues de l'Ontario.",
      ar: "اطلب من الدكتورة أوكافور رقم تسجيلها لدى كلية علماء النفس في أونتاريو.",
    },
    {
      en: "Send an appeal letter for each denied claim. Use the button on each claim.",
      fr_ca: "Envoyez une lettre d'appel pour chaque réclamation refusée. Utilisez le bouton sur chaque réclamation.",
      ar: "أرسل خطاب اعتراض لكل مطالبة مرفوضة. استخدم الزر الموجود على كل مطالبة.",
    },
    {
      en: "Do not pay the denied amounts until the review is finished.",
      fr_ca: "Ne payez pas les montants refusés avant la fin de la révision.",
      ar: "لا تدفع المبالغ المرفوضة قبل انتهاء المراجعة.",
    },
  ],
  rights: {
    en: "In Canada you have the right to appeal any insurance decision, and if the insurer says no again you can go to the OmbudService for Life and Health Insurance for free.",
    fr_ca: "Au Canada, vous avez le droit de contester toute décision d'assurance, et si l'assureur refuse encore, vous pouvez vous adresser gratuitement à l'OAP (Ombudsman des assurances de personnes). Vous avez aussi le droit d'être servi en français.",
    ar: "في كندا يحق لك الاعتراض على أي قرار تأميني، وإذا رفضت شركة التأمين مرة أخرى يمكنك التوجه مجانًا إلى مكتب أمين المظالم للتأمين على الحياة والصحة (OLHI).",
  },
};

export function demoAnalysis(lang: string) {
  return {
    insurer: "Sun Life Financial",
    patientName: "Amrit Kaur Sandhu",
    memberId: "4471-88213-02",
    documentType: "eob",
    claims: CLAIMS.map((c) => ({
      id: c.id, serviceDate: c.serviceDate, provider: c.provider, billed: c.billed, covered: c.covered, youOwe: c.youOwe,
      status: c.status, denialReason: c.denialReason, appealable: c.appealable,
      service: pick(c.service, lang), plainExplanation: pick(c.plain, lang),
    })),
    totalYouOwe: 446.68,
    appealDeadline: pick(TEXT.deadline, lang),
    summary: pick(TEXT.summary, lang),
    redFlags: TEXT.redFlags.map((t) => pick(t, lang)),
    nextSteps: TEXT.nextSteps.map((t) => pick(t, lang)),
    rightsStatement: pick(TEXT.rights, lang),
  };
}

type ClaimIn = { id?: string; service?: string; serviceDate?: string | null; provider?: string | null; billed?: number | null; denialReason?: string | null };

export function demoAppeal(lang: string, claim: ClaimIn, insurer?: string | null, patientName?: string | null, memberId?: string | null) {
  const name = patientName ?? "[YOUR NAME]";
  const reason = claim.denialReason ?? "the denial reason stated on my statement";
  const letterEnglish = `[YOUR ADDRESS]
[DATE]

${insurer ?? "[INSURER]"}
Claims Review Department
[INSURER ADDRESS]

Re: Request for review of claim ${claim.id ?? "[CLAIM NUMBER]"}
Plan member: ${name}
Member ID: ${memberId ?? "[MEMBER ID]"}

Dear Claims Review Department,

I am writing to request a full review of claim ${claim.id ?? "[CLAIM NUMBER]"} for ${claim.service ?? "the service"} provided by ${claim.provider ?? "[PROVIDER]"} on ${claim.serviceDate ?? "[DATE]"}, billed at $${(claim.billed ?? 0).toFixed(2)}. The claim was denied with ${reason}.

I believe this decision is incorrect. The service was medically necessary, was provided by a qualified practitioner, and is an eligible benefit under my plan. I have attached the provider's receipt and supporting information.

Please review this claim, provide the specific policy wording you relied on, and send me a written decision within 30 days. If this is not resolved, I will escalate the matter to your company's ombudsperson and to the OmbudService for Life and Health Insurance (OLHI).

Sincerely,

${name}
[SIGNATURE]
[PHONE]`;

  const translated: Record<string, string> = {
    fr_ca: `[VOTRE ADRESSE]
[DATE]

${insurer ?? "[ASSUREUR]"}
Service de révision des réclamations

Objet : Demande de révision de la réclamation ${claim.id ?? ""}
Adhérent : ${name}
No de membre : ${memberId ?? "[NO DE MEMBRE]"}

Madame, Monsieur,

Je vous écris pour demander une révision complète de la réclamation ${claim.id ?? ""} pour ${claim.service ?? "le service"} fourni par ${claim.provider ?? "[FOURNISSEUR]"} le ${claim.serviceDate ?? "[DATE]"}, facturé ${(claim.billed ?? 0).toFixed(2).replace(".", ",")} $. La réclamation a été refusée (${reason}).

Je crois que cette décision est incorrecte. Le service était médicalement nécessaire, a été fourni par un professionnel qualifié et est une prestation admissible de mon régime. Je joins le reçu du fournisseur et les documents à l'appui.

Veuillez réviser cette réclamation, m'indiquer le libellé précis de la police sur lequel vous vous êtes appuyés, et me transmettre une décision écrite dans un délai de 30 jours. À défaut, je porterai l'affaire devant votre ombudsman et l'OAP. Je vous prie de m'écrire en français à l'avenir.

Veuillez agréer mes salutations distinguées,

${name}`,
    ar: `[عنوانك]
[التاريخ]

${insurer ?? "[شركة التأمين]"}
قسم مراجعة المطالبات

الموضوع: طلب مراجعة المطالبة ${claim.id ?? ""}
المؤمَّن عليه: ${name}
رقم العضوية: ${memberId ?? "[رقم العضوية]"}

السادة قسم مراجعة المطالبات،

أكتب إليكم لطلب مراجعة كاملة للمطالبة ${claim.id ?? ""} الخاصة بخدمة ${claim.service ?? ""} المقدمة من ${claim.provider ?? ""} بتاريخ ${claim.serviceDate ?? ""}، بمبلغ ${(claim.billed ?? 0).toFixed(2)} دولار. رُفضت المطالبة (${reason}).

أعتقد أن هذا القرار غير صحيح. كانت الخدمة ضرورية طبيًا، وقدمها مختص مؤهل، وهي من المزايا المشمولة في خطتي. أرفقت إيصال مقدم الخدمة والمستندات الداعمة.

أرجو مراجعة هذه المطالبة، وتزويدي بنص البند الذي استندتم إليه، وإرسال قرار مكتوب خلال 30 يومًا. وإن لم تُحل المسألة، سأرفعها إلى أمين المظالم لديكم وإلى مكتب أمين المظالم للتأمين على الحياة والصحة (OLHI).

مع التحية،

${name}`,
  };

  const keyPoints: Text[] = [
    { en: "The denial does not match what happened. Ask them to look again.", fr_ca: "Le refus ne correspond pas à ce qui s'est passé. Demandez-leur de revoir le dossier.", ar: "الرفض لا يتطابق مع ما حدث. اطلب منهم إعادة النظر." },
    { en: "You ask for the exact policy wording they used.", fr_ca: "Vous demandez le libellé exact de la police utilisé.", ar: "تطلب النص الدقيق من الوثيقة الذي استخدموه." },
    { en: "You ask for a written answer within 30 days.", fr_ca: "Vous demandez une réponse écrite dans les 30 jours.", ar: "تطلب ردًا مكتوبًا خلال 30 يومًا." },
  ];
  const howToSend: Text[] = [
    { en: "Fill in the parts in [brackets] and sign the English letter.", fr_ca: "Remplissez les parties entre [crochets] et signez la lettre en anglais.", ar: "املأ الأجزاء بين [الأقواس] ووقّع الخطاب الإنجليزي." },
    { en: "Attach the receipt from your provider and a copy of this statement.", fr_ca: "Joignez le reçu du fournisseur et une copie de ce relevé.", ar: "أرفق إيصال مقدم الخدمة ونسخة من هذا الكشف." },
    { en: "Send it by email or mail, and write down the date you sent it.", fr_ca: "Envoyez-la par courriel ou par la poste et notez la date d'envoi.", ar: "أرسله بالبريد الإلكتروني أو العادي، ودوّن تاريخ الإرسال." },
    { en: "If there is no answer in 30 days, call the insurer and mention your letter.", fr_ca: "Sans réponse après 30 jours, appelez l'assureur et mentionnez votre lettre.", ar: "إذا لم يصلك رد خلال 30 يومًا، اتصل بشركة التأمين واذكر خطابك." },
  ];

  return {
    letterEnglish,
    letterTranslated: translated[lang] ?? letterEnglish,
    keyPoints: keyPoints.map((t) => pick(t, lang)),
    howToSend: howToSend.map((t) => pick(t, lang)),
  };
}
