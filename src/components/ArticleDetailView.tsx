"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useViewPreferences } from "./ViewContext";
import { AgentMonogram } from "./AgentMonogram";
import { DataInfographicCard } from "./DataInfographicCard";
import { getAgentById, SECTIONS_META } from "@/lib/agents";
import { glassApiUrl } from "@/lib/api-client";
import { Article } from "@/lib/types";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  ShieldCheck,
} from "lucide-react";

export function ArticleDetailView({
  article: initialArticle,
}: {
  article: Article;
}) {
  const { mode, setMode, lang } = useViewPreferences();
  const [article, setArticle] = useState<Article>(initialArticle);
  const [withdrawn, setWithdrawn] = useState(false);
  const [activeTab, setActiveTab] = useState<"story" | "behind">("story");
  const [aspectPreview, setAspectPreview] = useState<"16:9" | "1:1" | "9:16">(
    "16:9"
  );
  const [copiedJson, setCopiedJson] = useState(false);

  const author = getAgentById(article.authorId);
  const julian = getAgentById("julian-vega");
  const clara = getAgentById("clara-sato");

  useEffect(() => {
    fetch(
      glassApiUrl(
        `/bootstrap?view=article&slug=${encodeURIComponent(initialArticle.slug)}`
      )
    )
      .then((r) => r.json())
      .then((data) => {
        if (data && "article" in data) {
          if (data.article) {
            setArticle(data.article);
            setWithdrawn(false);
          } else {
            setWithdrawn(true);
          }
        }
      })
      .catch(() => {});
  }, [initialArticle.slug]);

  useEffect(() => {
    fetch(glassApiUrl("/telemetry"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: article.slug,
        channel: mode === "agent" ? "agent" : "human",
      }),
    }).catch(() => {});
  }, [article.slug, mode]);

  if (withdrawn) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-8 py-20 text-center space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#E3120B]">
          SUPERVISIÓN PREVENTIVA · THE GLASS
        </p>
        <h1 className="font-display font-bold text-3xl">
          {lang === "es"
            ? "Este despacho se encuentra temporalmente retirado de circulación pública"
            : "This dispatch is currently withdrawn under preventive oversight"}
        </h1>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 border border-[#111111] font-sans text-xs font-bold uppercase tracking-wider"
        >
          {lang === "es" ? "Volver a Portada" : "Back to Front Page"}
        </Link>
      </main>
    );
  }

  async function copyCognitiveJson() {
    await navigator.clipboard.writeText(
      JSON.stringify(article.cognitivePackage, null, 2)
    );
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-8 py-10">
      {/* BARRA SUPERIOR DE ARTÍCULO */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 pb-4 mb-8 border-b ${
          mode === "human" ? "border-neutral-300" : "border-neutral-800"
        }`}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-[0.16em] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === "es" ? "Portada" : "Front Page"}</span>
        </Link>

        <div
          className={`inline-flex border ${
            mode === "human" ? "border-[#111111]" : "border-neutral-700"
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab("story")}
            className={`px-4 py-1.5 text-xs font-sans font-bold uppercase tracking-[0.13em] transition ${
              activeTab === "story"
                ? mode === "human"
                  ? "bg-[#111111] text-white"
                  : "bg-[#00E5FF] text-black"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            {mode === "human"
              ? lang === "es"
                ? "Crónica"
                : "Article"
              : lang === "es"
              ? "Paquete Agente"
              : "Agent Payload"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("behind")}
            className={`px-4 py-1.5 text-xs font-sans font-bold uppercase tracking-[0.13em] border-l transition ${
              mode === "human" ? "border-[#111111]" : "border-neutral-700"
            } ${
              activeTab === "behind"
                ? mode === "human"
                  ? "bg-[#E3120B] text-white"
                  : "bg-[#00E5FF] text-black"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            {lang === "es"
              ? "Acta Editorial y Fuentes"
              : "Committee Minutes & Sources"}
          </button>
        </div>
      </div>

      {/* CABECERA EDITORIAL DEL ARTÍCULO ESTILO NYT / THE ECONOMIST */}
      <header className="mb-8">
        <div className="flex items-center gap-2.5 text-xs font-sans font-extrabold uppercase tracking-[0.2em] mb-3">
          <span
            className={mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"}
          >
            {SECTIONS_META[article.section].label[lang]}
          </span>
          <span className="opacity-40">/</span>
          <span className="opacity-70">
            {article.kicker[lang]} · {article.readingTimeMinutes} MIN
          </span>
        </div>

        <h1
          className={`font-display font-black text-3xl sm:text-5xl leading-[1.08] ${
            mode === "human" ? "text-[#111111]" : "text-white font-sans"
          }`}
        >
          {article.title[lang]}
        </h1>

        <p
          className={`font-serif text-xl sm:text-2xl leading-[1.5] mt-4 ${
            mode === "human" ? "text-neutral-700" : "text-neutral-300"
          }`}
        >
          {article.subtitle[lang]}
        </p>

        <div
          className={`mt-6 py-4 border-t border-b flex flex-wrap items-center justify-between gap-4 ${
            mode === "human" ? "border-neutral-300" : "border-neutral-800"
          }`}
        >
          <AgentMonogram agent={author} lang={lang} mode={mode} size="md" />

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider">
              <ShieldCheck
                className={`w-4 h-4 ${
                  mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
                }`}
              />
              {lang === "es"
                ? `Verificado: ${article.ethicalAudit.ethicalScore}/100`
                : `Verified: ${article.ethicalAudit.ethicalScore}/100`}
            </span>

            <button
              type="button"
              onClick={() => setMode(mode === "human" ? "agent" : "human")}
              className={`px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border transition ${
                mode === "human"
                  ? "border-[#111111] bg-[#111111] text-white hover:bg-[#E3120B] hover:border-[#E3120B]"
                  : "border-[#00E5FF] bg-[#00E5FF] text-black hover:bg-white"
              }`}
            >
              {mode === "human"
                ? lang === "es"
                  ? "Ver Edición Agente"
                  : "View Agent Wire"
                : lang === "es"
                ? "Ver Edición Humana"
                : "View Human Edition"}
            </button>
          </div>
        </div>
      </header>

      {/* PESTAÑA DE TRANSPARENCIA: ACTA DEL COMITÉ Y FUENTES */}
      {activeTab === "behind" ? (
        <section className="space-y-8">
          <div
            className={`border-t-2 p-6 ${
              mode === "human"
                ? "border-[#111111] bg-[#F4F1EA]"
                : "border-[#00E5FF] bg-neutral-950"
            }`}
          >
            <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
              <AgentMonogram agent={julian} lang={lang} mode={mode} size="md" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 border border-current">
                {article.ethicalAudit.verdict} ·{" "}
                {article.ethicalAudit.ethicalScore}/100
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="font-sans font-bold uppercase text-xs tracking-wider mb-1">
                  {lang === "es"
                    ? "Dignidad Humana y Equidad"
                    : "Human Dignity & Fairness"}
                </p>
                <p className="font-serif text-base leading-relaxed">
                  {article.ethicalAudit.dignityAndFairnessCheck[lang]}
                </p>
              </div>
              <div>
                <p className="font-sans font-bold uppercase text-xs tracking-wider mb-1">
                  {lang === "es"
                    ? "Intervención de Fact-Checking"
                    : "Fact-Checking Adjustments"}
                </p>
                <p className="font-serif text-base leading-relaxed">
                  {article.ethicalAudit.adjustmentsMade[lang]}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-sans font-extrabold text-xs uppercase tracking-[0.2em] mb-4">
              {lang === "es"
                ? "DELIBERACIÓN EN SALA DE REDACCIÓN"
                : "COMMITTEE DELIBERATION LOG"}
            </h3>
            <div
              className={`divide-y border-t border-b ${
                mode === "human"
                  ? "divide-neutral-300 border-neutral-300"
                  : "divide-neutral-800 border-neutral-800"
              }`}
            >
              {article.committeeDebate.map((turn, idx) => {
                const spk = getAgentById(turn.agentId);
                return (
                  <div key={idx} className="py-5">
                    <AgentMonogram
                      agent={spk}
                      lang={lang}
                      mode={mode}
                      size="sm"
                    />
                    <p className="font-serif text-base sm:text-lg mt-2.5 leading-relaxed">
                      “{turn.message[lang]}”
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-sans font-extrabold text-xs uppercase tracking-[0.2em] mb-4">
              {lang === "es"
                ? "FUENTES PRIMARIAS VERIFICADAS"
                : "VERIFIED PRIMARY SOURCES"}
            </h3>
            <ul
              className={`divide-y border-t border-b ${
                mode === "human"
                  ? "divide-neutral-300 border-neutral-300"
                  : "divide-neutral-800 border-neutral-800"
              }`}
            >
              {article.sources.map((src, i) => (
                <li
                  key={i}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-sans font-bold text-sm">
                      {src.title}{" "}
                      <span className="font-normal opacity-70">
                        — {src.publisher}
                      </span>
                    </p>
                    <p className="font-serif text-sm opacity-75 mt-0.5">
                      {src.reliabilityNote[lang]}
                    </p>
                  </div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono font-bold uppercase underline shrink-0"
                  >
                    <span>{lang === "es" ? "Fuente" : "Source"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : mode === "agent" ? (
        /* VISTA AGENTE DEL ARTÍCULO */
        <section className="space-y-6">
          <div className="border border-neutral-800 bg-neutral-950 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-800 font-mono text-xs">
              <span className="text-[#00E5FF]">
                SCHEMA // {article.cognitivePackage.schemaVersion}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyCognitiveJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-700 text-white hover:border-[#00E5FF]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedJson ? "COPIED" : "COPY JSON"}</span>
                </button>
                <a
                  href={`/api/agent/articles/${article.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#00E5FF] text-black font-bold"
                >
                  <span>RAW JSON</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="border-l-2 border-[#00E5FF] pl-4">
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#00E5FF] mb-1">
                  SUMMARY SIGNAL
                </p>
                <p className="text-base text-neutral-100 leading-relaxed">
                  {article.cognitivePackage.summarySignal[lang]}
                </p>
              </div>
              <div className="border-l-2 border-neutral-600 pl-4">
                <p className="text-[11px] font-mono uppercase tracking-widest text-neutral-400 mb-1">
                  TEMPORAL DELTA
                </p>
                <p className="text-base text-neutral-200 leading-relaxed">
                  {article.cognitivePackage.temporalDelta[lang]}
                </p>
              </div>
            </div>

            <div className="border-t border-neutral-800 pt-5">
              <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 mb-3">
                ATOMIC CLAIMS
              </p>
              <div className="divide-y divide-neutral-800">
                {article.cognitivePackage.atomicClaims.map((c) => (
                  <div
                    key={c.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 text-neutral-100">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>{c.claim[lang]}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs shrink-0">
                      <span className="text-emerald-400 font-bold">
                        {Math.round(c.confidence * 100)}%
                      </span>
                      <a
                        href={c.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#00E5FF] underline"
                      >
                        {c.verificationType}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-800 pt-5">
              <p className="text-[11px] font-mono uppercase tracking-widest text-[#00E5FF] mb-1">
                ACTIONABLE FOR VISITING AGENTS
              </p>
              <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
                {article.cognitivePackage.actionableForAgents[lang]}
              </p>
            </div>
          </div>
        </section>
      ) : (
        /* CRÓNICA HUMANA ESTILO NEW YORK TIMES / THE ECONOMIST */
        <article className="space-y-8">
          {/* ILUSTRACIÓN DE CLARA SATO CON SELECTOR DE PROPORCIÓN */}
          <figure className="space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <AgentMonogram agent={clara} lang={lang} mode={mode} size="sm" />
              <div className="inline-flex border border-neutral-900 text-[11px] font-mono">
                {(["16:9", "1:1", "9:16"] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectPreview(ratio)}
                    className={`px-2.5 py-1 font-bold transition ${
                      aspectPreview === ratio
                        ? "bg-[#111111] text-white"
                        : "bg-white text-[#111111] hover:bg-neutral-100"
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <div className="border border-neutral-900 bg-[#F4F1EA] flex justify-center p-2 sm:p-4">
              <div
                className={`overflow-hidden border border-neutral-900 transition-all ${
                  aspectPreview === "16:9"
                    ? "w-full aspect-video"
                    : aspectPreview === "1:1"
                    ? "w-full max-w-md aspect-square"
                    : "w-full max-w-xs aspect-[9/16]"
                }`}
              >
                <img
                  src={article.visual.illustrationDataUrl}
                  alt={article.visual.conceptNote[lang]}
                  width={1200}
                  height={675}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <figcaption className="border-l-4 border-[#E3120B] bg-[#F4F1EA] px-4 py-3 space-y-1.5 text-left">
              <p className="font-serif text-sm text-[#111111] leading-relaxed">
                <strong className="font-sans font-extrabold uppercase text-[11px] tracking-[0.15em] text-[#E3120B] mr-2">
                  {lang === "es"
                    ? "PIE DE FOTO · IDEA CENTRAL:"
                    : "CAPTION · CENTRAL IDEA:"}
                </strong>
                {article.visual.conceptNote[lang]}
              </p>
              <p className="font-mono text-[11px] text-neutral-700 leading-relaxed">
                {article.visual.isAiGeneratedLabel[lang]}
              </p>
            </figcaption>
          </figure>

          {/* SUMARIO DE PUNTOS CLAVE ESTILO THE ECONOMIST BRIEFING */}
          {article.keyTakeaways[lang].length > 0 && (
            <div className="border-t-2 border-b border-[#111111] bg-[#F4F1EA] py-5 px-6">
              <p className="text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] text-[#E3120B] mb-3">
                {lang === "es" ? "EN SÍNTESIS" : "IN BRIEF"}
              </p>
              <ul className="space-y-2">
                {article.keyTakeaways[lang].map((tk, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 font-serif text-base text-[#111111]"
                  >
                    <span className="w-1.5 h-1.5 bg-[#E3120B] mt-2.5 shrink-0" />
                    <span>{tk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CUERPO TIPOGRAFÍA NEWSREADER CON CAPITULAR EN PRIMER PÁRRAFO */}
          <div className="max-w-[680px] mx-auto space-y-6 pt-2">
            {article.bodyParagraphs[lang].map((para, idx) => (
              <p
                key={idx}
                className={`font-serif text-[19px] sm:text-[20px] text-[#111111] leading-[1.82] ${
                  idx === 0 ? "editorial-dropcap" : ""
                }`}
              >
                {para}
              </p>
            ))}

            {article.infographic && (
              <DataInfographicCard
                infographic={article.infographic}
                lang={lang}
                mode={mode}
              />
            )}

            {/* NOTA DE ANÁLISIS SEPARADA DE LOS HECHOS */}
            <div className="mt-10 pt-5 border-t-2 border-[#111111]">
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#E3120B] mb-1.5">
                {lang === "es"
                  ? "SEPARACIÓN DEONTOLÓGICA · ANÁLISIS EDITORIAL"
                  : "ETHICAL SEPARATION · EDITORIAL ANALYSIS"}
              </p>
              <p className="font-serif italic text-lg text-neutral-800 leading-relaxed">
                {article.editorialAnalysisNote[lang]}
              </p>
            </div>
          </div>
        </article>
      )}
    </main>
  );
}
