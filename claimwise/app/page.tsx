"use client";

import { useEffect, useRef, useState } from "react";
import { LANGUAGES, PROVINCES, SAMPLES } from "@/lib/prompts";
import { detectLang, strings } from "@/lib/strings";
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
  pending: { bar: "bg-slate-400", chip: "bg-ground text-ink-soft" },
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
  const [uiLang, setUiLang] = useState("en");
  const [resultLang, setResultLang] = useState<string | null>(null);
  const lastInput = useRef<{ file?: File; sampleId: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  // Everything fixed on screen follows the active language; AI output stays in resultLang until re-run.
  const active = lang ?? uiLang;
  const rtl = !!LANGUAGES[active]?.rtl;
  const tx = strings(active);
  const dir = rtl ? "rtl" : "ltr";
  const resultDir = resultLang && LANGUAGES[resultLang]?.rtl ? "rtl" : "ltr";
  const resultTx = strings(resultLang ?? active);

  useEffect(() => {
    const saved = localStorage.getItem("claimwise-lang");
    setUiLang(saved && LANGUAGES[saved] ? saved : detectLang(navigator.languages ?? [navigator.language]));
  }, []);

  useEffect(() => {
    document.documentElement.lang = tx.htmlLang;
    document.documentElement.dir = dir;
  }, [tx.htmlLang, dir]);

  function chooseLang(code: string, start: boolean) {
    setUiLang(code);
    if (start || lang) setLang(code);
    localStorage.setItem("claimwise-lang", code);
  }

  async function analyze(file?: File, sampleId = "sunlife", useLang = lang) {
    if (!useLang) return;
    lastInput.current = { file, sampleId };
    setError(null);
    setLoading(true);
    setLoadingIdx(0);
    const timer = setInterval(() => setLoadingIdx((i) => Math.min(i + 1, tx.loading.length - 1)), 3500);
    const form = new FormData();
    form.set("lang", useLang);
    form.set("province", province);
    if (file) form.set("file", file);
    else form.set("sample", sampleId);
    try {
      const res = await fetch("/api/analyze", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAnalysis(data);
      setResultLang(useLang);
      setAppeal(null);
      setAppealFor(null);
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
          lang: resultLang ?? lang,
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
    <div className="min-h-screen bg-ground text-ink" dir={dir} lang={tx.htmlLang}>
      <div className="print:hidden">
      <header className="bg-ground">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <button onClick={() => { setLang(null); reset(); setResultLang(null); }} className="-ms-2 flex items-center gap-2 rounded-full py-1 ps-1 pe-3 ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-white font-bold">C</span>
            <span className="text-lg font-semibold tracking-tight">Claimwise</span>
          </button>
          <select
            aria-label={tx.language}
            value={active}
            onChange={(e) => chooseLang(e.target.value, false)}
            className="max-w-[11rem] cursor-pointer rounded-full bg-surface py-2 ps-4 pe-3 text-sm font-medium text-ink ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {Object.entries(LANGUAGES).map(([code, l]) => (
              <option key={code} value={code}>{l.nativeName}</option>
            ))}
          </select>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {error && (
          <div className="mb-6 rounded-2xl bg-red-50 p-4 text-amber-950">{error}</div>
        )}

        {/* STEP 1: language */}
        {!lang && (
          <section>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{tx.heroTitle}</h1>
            <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-ink-soft sm:text-xl">
              {tx.heroSub}
            </p>
            <h2 className="mt-12 mb-4 text-lg font-semibold">{tx.chooseLanguage}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Object.entries(LANGUAGES).map(([code, l]) => (
                <button
                  key={code}
                  onClick={() => chooseLang(code, true)}
                  className="rounded-2xl bg-surface p-4 text-start active:scale-[0.99] ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="text-xl font-semibold"><bdi>{l.nativeName}</bdi></div>
                  <div className="text-sm text-ink-soft">{l.label}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* STEP 2: upload */}
        {lang && !analysis && !loading && (
          <section>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{tx.uploadTitle}</h1>
            <p className="mt-3 text-lg text-ink-soft">{tx.uploadSub}</p>

            <label className="mt-6 block text-sm font-medium text-ink-soft">{tx.province}</label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="mt-2 w-full rounded-2xl border-2 border-field bg-surface p-3 text-base focus-visible:outline-2 focus-visible:outline-accent"
            >
              {Object.entries(PROVINCES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => cameraRef.current?.click()}
                className="rounded-2xl bg-accent p-6 text-start text-white transition hover:bg-accent-strong ring-4 ring-transparent transition hover:ring-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
              >
                <Camera size={32} weight="regular" aria-hidden />
                <div className="mt-2 text-lg font-semibold">{tx.takePhoto}</div>
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="rounded-2xl bg-surface p-6 text-start ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
              >
                <FileArrowUp size={32} weight="regular" className="text-ink-soft" aria-hidden />
                <div className="mt-2 text-lg font-semibold">{tx.uploadFile}</div>
                <div className="text-sm text-ink-soft">{tx.fileTypes}</div>
              </button>
            </div>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => e.target.files?.[0] && analyze(e.target.files[0])} />
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden onChange={(e) => e.target.files?.[0] && analyze(e.target.files[0])} />

            <div className="mt-6 rounded-2xl bg-field p-4">
              <div className="text-sm font-medium text-ink-soft">{tx.trySample}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {Object.entries(SAMPLES).map(([id, s]) => (
                  <button key={id} onClick={() => analyze(undefined, id)} className="rounded-full bg-surface px-4 py-2 text-sm text-ink ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]">
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-5 text-sm text-ink-soft">
              {tx.privacy}
            </p>
          </section>
        )}

        {/* LOADING */}
        {loading && (
          <section className="flex flex-col items-center py-10 text-center">
            <p className="text-lg font-medium" aria-live="polite">{tx.loading[loadingIdx]}</p>
            <div className="mt-6 w-full space-y-3 text-start" aria-hidden>
              <div className="rounded-2xl bg-surface p-6 motion-safe:animate-pulse">
                <div className="h-3 w-24 rounded bg-field" />
                <div className="mt-3 h-6 w-48 rounded bg-field" />
                <div className="mt-5 h-3 w-full rounded bg-ground" />
                <div className="mt-2 h-3 w-4/5 rounded bg-ground" />
              </div>
              {[0, 1].map((i) => (
                <div key={i} className="overflow-hidden rounded-2xl bg-surface motion-safe:animate-pulse">
                  <div className="h-1.5 bg-field" />
                  <div className="p-5">
                    <div className="h-4 w-40 rounded bg-field" />
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="h-8 rounded bg-ground" />
                      <div className="h-8 rounded bg-ground" />
                      <div className="h-8 rounded bg-ground" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 3: results */}
        {analysis && (
          <section>
            {resultLang && lang && resultLang !== lang && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-field p-4">
                <span className="font-medium">{tx.redoResults.replace("{lang}", LANGUAGES[lang].nativeName)}</span>
                <button
                  onClick={() => lastInput.current && analyze(lastInput.current.file, lastInput.current.sampleId, lang)}
                  className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white transition hover:bg-accent-strong ring-4 ring-transparent transition hover:ring-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
                >
                  {LANGUAGES[lang].nativeName}
                </button>
              </div>
            )}
            <div dir={resultDir} lang={resultTx.htmlLang}>
            <div className="rounded-2xl bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-ink-soft">{analysis.insurer ?? tx.statement}</div>
                  <h1 className="text-2xl font-bold">{analysis.patientName ?? ""}</h1>
                </div>
                {analysis.totalYouOwe != null && (
                  <div className="text-end">
                    <div className="text-sm text-ink-soft">{tx.youOwe}</div>
                    <div className="text-4xl font-bold tracking-tight text-ink">{money(analysis.totalYouOwe)}</div>
                  </div>
                )}
              </div>
              <p className="mt-4 text-lg leading-relaxed">{analysis.summary}</p>
              {analysis.appealDeadline && (
                <div className="mt-4 rounded-lg bg-amber-50 p-3 text-amber-900 flex items-start gap-2"><Clock size={20} className="mt-0.5 shrink-0" aria-hidden />{analysis.appealDeadline}</div>
              )}
            </div>

            {analysis.redFlags?.length > 0 && (
              <div className="mt-4 rounded-2xl bg-amber-50 p-5">
                <h2 className="flex items-center gap-2 font-semibold text-amber-950"><Warning size={20} aria-hidden />{tx.problems}</h2>
                <ul className="mt-2 space-y-2 text-amber-950">
                  {analysis.redFlags.map((f, i) => <li key={i}>• {f}</li>)}
                </ul>
              </div>
            )}

            <div className="mt-6 space-y-3">
              {analysis.claims.map((c) => {
                const s = STATUS_STYLE[c.status] ?? STATUS_STYLE.pending;
                const canFight = c.appealable || c.status === "denied" || c.status === "partial";
                return (
                  <div key={c.id} className="overflow-hidden rounded-2xl bg-surface">
                    <div className={`h-1.5 ${s.bar}`} />
                    <div className="p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold">{c.service}</div>
                          <div className="text-sm text-ink-soft">{[c.provider, c.serviceDate].filter(Boolean).join(" · ")}</div>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-sm font-medium ${s.chip}`} >{tx.status[c.status] ?? tx.status.pending}</span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                        <div><div className="text-ink-soft">{tx.billed}</div><div className="font-medium" dir="ltr">{money(c.billed)}</div></div>
                        <div><div className="text-ink-soft">{tx.insurancePaid}</div><div className="font-medium text-emerald-700" dir="ltr">{money(c.covered)}</div></div>
                        <div><div className="text-ink-soft">{tx.youOwe}</div><div className="font-medium text-red-700" dir="ltr">{money(c.youOwe)}</div></div>
                      </div>
                      <p className="mt-3 leading-relaxed text-ink-soft">{c.plainExplanation}</p>
                      {canFight && (
                        <button
                          onClick={() => fight(c)}
                          disabled={appealLoading}
                          className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-white transition hover:bg-accent-strong ring-4 ring-transparent transition hover:ring-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] disabled:opacity-50"
                        >
                          {appealLoading && appealFor === c.id ? tx.writingAppeal : <><Scales size={18} aria-hidden />{tx.fightThis}</>}
                        </button>
                      )}

                      {appealFor === c.id && appeal && (
                        <div className="mt-5 rounded-2xl bg-ground p-4">
                          <ul className="space-y-1 text-ink">
                            {appeal.keyPoints.map((p, i) => <li key={i} className="flex items-start gap-2"><Check size={18} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden />{p}</li>)}
                          </ul>
                          <div className="mt-4 flex gap-2">
                            <button onClick={() => setShowEnglish(true)} className={`rounded-full px-4 py-1.5 text-sm ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${showEnglish ? "bg-ink text-white" : "bg-surface"}`}>{tx.englishSend}</button>
                            <button onClick={() => setShowEnglish(false)} className={`rounded-full px-4 py-1.5 text-sm ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${!showEnglish ? "bg-ink text-white" : "bg-surface"}`}>{LANGUAGES[resultLang ?? lang!].nativeName}</button>
                          </div>
                          <pre
                            dir={!showEnglish && resultDir === "rtl" ? "rtl" : "ltr"}
                            className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-surface p-4 font-sans text-sm leading-relaxed"
                          >
                            {showEnglish ? appeal.letterEnglish : appeal.letterTranslated}
                          </pre>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              onClick={() => { navigator.clipboard.writeText(appeal.letterEnglish); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                              className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong ring-4 ring-transparent transition hover:ring-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
                            >
                              {copied ? tx.copied : tx.copyEnglish}
                            </button>
                            <button onClick={() => downloadPdf(appeal.letterEnglish, `appeal-${c.id}.pdf`)} className="rounded-full bg-surface px-4 py-2 text-sm ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]">{tx.downloadPdf}</button>
                            <button onClick={() => window.print()} className="rounded-full bg-surface px-4 py-2 text-sm ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]">{tx.print}</button>
                            <button onClick={() => download(showEnglish ? appeal.letterEnglish : appeal.letterTranslated, `appeal-${c.id}${showEnglish ? "" : `-${lang}`}.txt`)} className="rounded-full bg-surface px-4 py-2 text-sm ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]">{tx.downloadTxt}</button>
                          </div>
                          <ol className="mt-4 list-decimal space-y-1 ps-5 text-sm text-ink-soft">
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
              <div className="mt-6 rounded-2xl bg-surface p-5">
                <h2 className="mb-2 font-semibold">{tx.nextSteps}</h2>
                <ol className="list-decimal space-y-2 ps-5">
                  {analysis.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </div>
            )}

            {analysis.rightsStatement && (
              <div className="mt-4 rounded-2xl bg-emerald-50 p-5 text-emerald-900 flex items-start gap-2"><ShieldCheck size={22} className="mt-0.5 shrink-0" aria-hidden />{analysis.rightsStatement}</div>
            )}

            </div>
            <button onClick={reset} className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-surface p-3 text-ink ring-2 ring-transparent transition hover:ring-accent/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              {rtl ? <ArrowRight size={18} aria-hidden /> : <ArrowLeft size={18} aria-hidden />}{tx.checkAnother}
            </button>
          </section>
        )}
      </main>
      </div>

      {appeal && (
        <pre
          dir={!showEnglish && resultDir === "rtl" ? "rtl" : "ltr"}
          lang={showEnglish ? "en" : resultTx.htmlLang}
          className="hidden whitespace-pre-wrap p-12 font-serif text-[12pt] leading-relaxed text-black print:block"
        >
          {showEnglish ? appeal.letterEnglish : appeal.letterTranslated}
        </pre>
      )}
    </div>
  );
}
