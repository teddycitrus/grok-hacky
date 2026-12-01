"use client";

import { useRef, useState } from "react";
import { LANGUAGES, PROVINCES, SAMPLES } from "@/lib/prompts";
import { strings } from "@/lib/strings";
import { ArrowLeft, ArrowRight, Camera, Check, Clock, FileArrowUp, Scales, ShieldCheck, Warning } from "@phosphor-icons/react";

type Claim = {
  id: string;
  service: string;
  serviceDate: string | null;
  provider: string | null;
  billed: number | null;
  covered: number | null;
  youOwe: number | null;
  status: "paid" | "partial" | "denied" | "pending";
  denialReason: string | null;
  appealable: boolean;
  plainExplanation: string;
};

type Analysis = {
  insurer: string | null;
  patientName: string | null;
  memberId: string | null;
  claims: Claim[];
  totalYouOwe: number | null;
  appealDeadline: string | null;
  summary: string;
  redFlags: string[];
  nextSteps: string[];
  rightsStatement: string;
};

type Appeal = { letterEnglish: string; letterTranslated: string; keyPoints: string[]; howToSend: string[] };

const money = (n: number | null) => (n == null ? "-" : `$${n.toFixed(2)}`);

const STATUS_STYLE: Record<Claim["status"], { bar: string; chip: string }> = {
  paid: { bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  partial: { bar: "bg-amber-500", chip: "bg-amber-50 text-amber-800 ring-amber-200" },
  denied: { bar: "bg-red-600", chip: "bg-red-50 text-red-800 ring-red-200" },
  pending: { bar: "bg-slate-400", chip: "bg-slate-50 text-slate-700 ring-slate-200" },
};

async function downloadPdf(text: string, name: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const margin = 72;
  const lineHeight = 16;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  doc.setFont("times", "normal");
  doc.setFontSize(12);
  const lines: string[] = doc.splitTextToSize(text, doc.internal.pageSize.getWidth() - margin * 2);
  let y = margin;
  for (const line of lines) {
    if (y > bottom) {
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y);
    y += lineHeight;
  }
  doc.save(name);
}

export default function Home() {
  const [lang, setLang] = useState<string | null>(null);
  const [province, setProvince] = useState("ON");
  const [loading, setLoading] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [appealFor, setAppealFor] = useState<string | null>(null);
  const [appeal, setAppeal] = useState<Appeal | null>(null);
  const [appealLoading, setAppealLoading] = useState(false);
  const [showEnglish, setShowEnglish] = useState(true);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const rtl = lang ? LANGUAGES[lang]?.rtl : false;
  const tx = strings(lang);
  const dir = rtl ? "rtl" : "ltr";

  async function analyze(file?: File, sampleId = "sunlife") {
    if (!lang) return;
    setError(null);
    setLoading(true);
    setLoadingIdx(0);
    const timer = setInterval(() => setLoadingIdx((i) => Math.min(i + 1, tx.loading.length - 1)), 3500);
    const form = new FormData();
    form.set("lang", lang);
    form.set("province", province);
    if (file) form.set("file", file);
    else form.set("sample", sampleId);
    try {
      const res = await fetch("/api/analyze", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAnalysis(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      clearInterval(timer);
      setLoading(false);
    }
  }

  async function fight(claim: Claim) {
    if (!analysis) return;
    setAppealFor(claim.id);
    setAppeal(null);
    setAppealLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/appeal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          province,
          claim,
          insurer: analysis.insurer,
          patientName: analysis.patientName,
          memberId: analysis.memberId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAppeal(data);
      setShowEnglish(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setAppealFor(null);
    } finally {
      setAppealLoading(false);
    }
  }

  function download(text: string, name: string) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function reset() {
    setAnalysis(null);
    setAppeal(null);
    setAppealFor(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="print:hidden">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <button onClick={() => { setLang(null); reset(); }} className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-red-600 text-white font-bold">C</span>
            <span className="text-lg font-semibold tracking-tight">Claimwise</span>
          </button>
          {lang && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{LANGUAGES[lang].nativeName}</span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>
        )}

        {/* STEP 1: language */}
        {!lang && (
          <section>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Understand your health insurance. Fight unfair denials.</h1>
            <p className="mt-3 text-lg text-slate-600">
              For newcomers to Canada. Upload a claim statement or denial letter and get it explained in your language, plus an appeal letter ready to send.
            </p>
            <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Choose your language</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Object.entries(LANGUAGES).map(([code, l]) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-red-400 hover:shadow focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <div className="text-xl font-semibold" dir={l.rtl ? "rtl" : "ltr"}>{l.nativeName}</div>
                  <div className="text-sm text-slate-500">{l.label}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* STEP 2: upload */}
        {lang && !analysis && !loading && (
          <section dir={dir} lang={tx.htmlLang}>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{tx.uploadTitle}</h1>
            <p className="mt-2 text-slate-600">{tx.uploadSub}</p>

            <label className="mt-6 block text-sm font-medium text-slate-700">{tx.province}</label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-base"
            >
              {Object.entries(PROVINCES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => cameraRef.current?.click()}
                className="rounded-2xl bg-red-600 p-6 text-start text-white shadow transition hover:bg-red-700 active:scale-[0.98]"
              >
                <Camera size={32} weight="regular" aria-hidden />
                <div className="mt-2 text-lg font-semibold">{tx.takePhoto}</div>
                <div className="text-sm text-red-100">{tx.useCamera}</div>
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-start transition hover:border-red-400 active:scale-[0.98]"
              >
                <FileArrowUp size={32} weight="regular" className="text-slate-700" aria-hidden />
                <div className="mt-2 text-lg font-semibold">{tx.uploadFile}</div>
                <div className="text-sm text-slate-500">{tx.fileTypes}</div>
              </button>
            </div>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => e.target.files?.[0] && analyze(e.target.files[0])} />
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden onChange={(e) => e.target.files?.[0] && analyze(e.target.files[0])} />

            <div className="mt-6 rounded-xl border border-slate-300 bg-white p-3">
              <div className="text-sm font-medium text-slate-700">{tx.trySample}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {Object.entries(SAMPLES).map(([id, s]) => (
                  <button key={id} onClick={() => analyze(undefined, id)} className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              {tx.privacy}
            </p>
          </section>
        )}

        {/* LOADING */}
        {loading && (
          <section dir={dir} lang={tx.htmlLang} className="flex flex-col items-center py-10 text-center">
            <p className="text-lg font-medium" aria-live="polite">{tx.loading[loadingIdx]}</p>
            <div className="mt-6 w-full space-y-3 text-start" aria-hidden>
              <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200 motion-safe:animate-pulse">
                <div className="h-3 w-24 rounded bg-slate-200" />
                <div className="mt-3 h-6 w-48 rounded bg-slate-200" />
                <div className="mt-5 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
              </div>
              {[0, 1].map((i) => (
                <div key={i} className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 motion-safe:animate-pulse">
                  <div className="h-1.5 bg-slate-200" />
                  <div className="p-5">
                    <div className="h-4 w-40 rounded bg-slate-200" />
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="h-8 rounded bg-slate-100" />
                      <div className="h-8 rounded bg-slate-100" />
                      <div className="h-8 rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 3: results */}
        {analysis && (
          <section dir={dir} lang={tx.htmlLang}>
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-slate-500">{analysis.insurer ?? tx.statement}</div>
                  <h1 className="text-2xl font-bold">{analysis.patientName ?? ""}</h1>
                </div>
                {analysis.totalYouOwe != null && (
                  <div className="text-end">
                    <div className="text-sm text-slate-500">{tx.youOwe}</div>
                    <div className="text-3xl font-bold text-red-600">{money(analysis.totalYouOwe)}</div>
                  </div>
                )}
              </div>
              <p className="mt-4 text-lg leading-relaxed">{analysis.summary}</p>
              {analysis.appealDeadline && (
                <div className="mt-4 rounded-lg bg-amber-50 p-3 text-amber-900 ring-1 ring-amber-200 flex items-start gap-2"><Clock size={20} className="mt-0.5 shrink-0" aria-hidden />{analysis.appealDeadline}</div>
              )}
            </div>

            {analysis.redFlags?.length > 0 && (
              <div className="mt-4 rounded-2xl bg-red-50 p-5 ring-1 ring-red-200">
                <h2 className="flex items-center gap-2 font-semibold text-red-900"><Warning size={20} aria-hidden />{tx.problems}</h2>
                <ul className="mt-2 space-y-2 text-red-900">
                  {analysis.redFlags.map((f, i) => <li key={i}>• {f}</li>)}
                </ul>
              </div>
            )}

            <div className="mt-6 space-y-3">
              {analysis.claims.map((c) => {
                const s = STATUS_STYLE[c.status] ?? STATUS_STYLE.pending;
                const canFight = c.appealable || c.status === "denied" || c.status === "partial";
                return (
                  <div key={c.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                    <div className={`h-1.5 ${s.bar}`} />
                    <div className="p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold">{c.service}</div>
                          <div className="text-sm text-slate-500">{[c.provider, c.serviceDate].filter(Boolean).join(" · ")}</div>
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${s.chip}`} >{tx.status[c.status] ?? tx.status.pending}</span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                        <div><div className="text-slate-500">{tx.billed}</div><div className="font-medium" dir="ltr">{money(c.billed)}</div></div>
                        <div><div className="text-slate-500">{tx.insurancePaid}</div><div className="font-medium text-emerald-700" dir="ltr">{money(c.covered)}</div></div>
                        <div><div className="text-slate-500">{tx.youOwe}</div><div className="font-medium text-red-700" dir="ltr">{money(c.youOwe)}</div></div>
                      </div>
                      <p className="mt-3 leading-relaxed text-slate-700">{c.plainExplanation}</p>
                      {canFight && (
                        <button
                          onClick={() => fight(c)}
                          disabled={appealLoading}
                          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 font-semibold text-white transition hover:bg-slate-700 active:scale-[0.98] disabled:opacity-50"
                        >
                          {appealLoading && appealFor === c.id ? tx.writingAppeal : <><Scales size={18} aria-hidden />{tx.fightThis}</>}
                        </button>
                      )}

                      {appealFor === c.id && appeal && (
                        <div className="mt-5 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                          <ul className="space-y-1 text-slate-800">
                            {appeal.keyPoints.map((p, i) => <li key={i} className="flex items-start gap-2"><Check size={18} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden />{p}</li>)}
                          </ul>
                          <div className="mt-4 flex gap-2">
                            <button onClick={() => setShowEnglish(true)} className={`rounded-lg px-3 py-1.5 text-sm ${showEnglish ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>{tx.englishSend}</button>
                            <button onClick={() => setShowEnglish(false)} className={`rounded-lg px-3 py-1.5 text-sm ${!showEnglish ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>{LANGUAGES[lang!].nativeName}</button>
                          </div>
                          <pre
                            dir={!showEnglish && rtl ? "rtl" : "ltr"}
                            className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-white p-4 font-sans text-sm leading-relaxed ring-1 ring-slate-200"
                          >
                            {showEnglish ? appeal.letterEnglish : appeal.letterTranslated}
                          </pre>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              onClick={() => { navigator.clipboard.writeText(appeal.letterEnglish); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 active:scale-[0.98]"
                            >
                              {copied ? tx.copied : tx.copyEnglish}
                            </button>
                            <button onClick={() => downloadPdf(appeal.letterEnglish, `appeal-${c.id}.pdf`)} className="rounded-lg bg-white px-4 py-2 text-sm ring-1 ring-slate-300 hover:bg-slate-50">{tx.downloadPdf}</button>
                            <button onClick={() => window.print()} className="rounded-lg bg-white px-4 py-2 text-sm ring-1 ring-slate-300 hover:bg-slate-50">{tx.print}</button>
                            <button onClick={() => download(showEnglish ? appeal.letterEnglish : appeal.letterTranslated, `appeal-${c.id}${showEnglish ? "" : `-${lang}`}.txt`)} className="rounded-lg bg-white px-4 py-2 text-sm ring-1 ring-slate-300 hover:bg-slate-50">{tx.downloadTxt}</button>
                          </div>
                          <ol className="mt-4 list-decimal space-y-1 ps-5 text-sm text-slate-700">
                            {appeal.howToSend.map((s, i) => <li key={i}>{s}</li>)}
                          </ol>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {analysis.nextSteps?.length > 0 && (
              <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <h2 className="mb-2 font-semibold">{tx.nextSteps}</h2>
                <ol className="list-decimal space-y-2 ps-5">
                  {analysis.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </div>
            )}

            {analysis.rightsStatement && (
              <div className="mt-4 rounded-2xl bg-emerald-50 p-5 text-emerald-900 ring-1 ring-emerald-200 flex items-start gap-2"><ShieldCheck size={22} className="mt-0.5 shrink-0" aria-hidden />{analysis.rightsStatement}</div>
            )}

            <button onClick={reset} className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white p-3 text-slate-700 hover:bg-slate-50">
              {rtl ? <ArrowRight size={18} aria-hidden /> : <ArrowLeft size={18} aria-hidden />}{tx.checkAnother}
            </button>
          </section>
        )}
      </main>
      </div>

      {appeal && (
        <pre
          dir={!showEnglish && rtl ? "rtl" : "ltr"}
          lang={showEnglish ? "en" : tx.htmlLang}
          className="hidden whitespace-pre-wrap p-12 font-serif text-[12pt] leading-relaxed text-black print:block"
        >
          {showEnglish ? appeal.letterEnglish : appeal.letterTranslated}
        </pre>
      )}
    </div>
  );
}
