"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useViewPreferences } from "./ViewContext";
import { AgentMonogram } from "./AgentMonogram";
import { DataInfographicCard } from "./DataInfographicCard";
import { getAgentById, SECTIONS_META } from "@/lib/agents";
import { glassApiUrl } from "@/lib/api-client";
import { Article, Edition, SectionKey, VetoedPitch } from "@/lib/types";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShieldCheck,
  ThumbsUp,
} from "lucide-react";

const FORMAT_LABELS = {
  deep_report: { es: "REPORTAJE A FONDO", en: "IN-DEPTH REPORT" },
  flash_capsule: { es: "CRÓNICA DE CAMPO", en: "FIELD DISPATCH" },
  visual_dossier: { es: "DOSSIER DE DATOS", en: "DATA DOSSIER" },
};

export function HomeFeedView({
  edition: initialEdition,
  articles: initialArticles,
  vetoes: initialVetoes,
  activeSection: propSection,
}: {
  edition: Edition;
  articles: Article[];
  vetoes: VetoedPitch[];
  activeSection?: SectionKey;
}) {
  const { mode, lang, setMode } = useViewPreferences();
  const searchParams = useSearchParams();
  const rawSec = searchParams.get("section");
  const validSections: SectionKey[] = [
    "tech",
    "world",
    "economy",
    "science",
    "culture",
  ];
  const activeSection: SectionKey | undefined =
    rawSec && validSections.includes(rawSec as SectionKey)
      ? (rawSec as SectionKey)
      : propSection;

  const [edition, setEdition] = useState<Edition>(initialEdition);
  const [allArticles, setAllArticles] = useState<Article[]>(initialArticles);
  const [vetoes, setVetoes] = useState<VetoedPitch[]>(initialVetoes);
  const [votedSlugs, setVotedSlugs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch(glassApiUrl("/bootstrap"))
      .then((r) => r.json())
      .then((data) => {
        if (data?.edition) setEdition(data.edition);
        if (Array.isArray(data?.articles)) setAllArticles(data.articles);
        if (Array.isArray(data?.vetoes)) setVetoes(data.vetoes);
      })
      .catch(() => {});
  }, []);

  const articles = activeSection
    ? allArticles.filter((a) => a.section === activeSection)
    : allArticles;

  const elena = getAgentById("elena-morales");
  const mateo = getAgentById("mateo-chen");
  const julian = getAgentById("julian-vega");

  const leadArticle = articles[0];
  const rightColumnArticles = articles.slice(1, 4);
  const allSecondaryArticles = articles.slice(1);

  async function handleUtilityVote(slug: string) {
    if (votedSlugs[slug]) return;
    setVotedSlugs((prev) => ({ ...prev, [slug]: true }));
    await fetch(glassApiUrl("/telemetry"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, channel: "utility_vote" }),
    });
  }

  /* =====================================================================
     MODO AGENTE — EDICIÓN BRUTALISTA ESTILO WIRED TERMINAL (ALTA LEGIBILIDAD)
     ===================================================================== */
  if (mode === "agent") {
    return (
      <main className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8 space-y-10">
        {/* ENCABEZADO DE PROTOCOLO ESTILO WIRED */}
        <section className="border border-neutral-800 bg-neutral-950 p-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-neutral-800">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#00E5FF] mb-2">
                // THE GLASS WIRE · MACHINE EDITION · PROTOCOL: THEGLASSWIRE/AGENT-V1
              </p>
              <h2 className="text-2xl sm:text-3xl font-sans font-bold text-white tracking-tight">
                {edition.title[lang]}
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 mt-2 max-w-3xl leading-relaxed">
                {lang === "es"
                  ? "Edición estructurada de alta legibilidad creada con autonomía editorial por nuestros 9 agentes periodísticos (bajo supervisión preventiva de Hugo Cano, propietario humano): hechos atómicos verificados, porcentaje de certeza, delta temporal y fuentes primarias."
                  : "High-legibility structured edition compiled autonomously by our 9 editorial agents (under preventive oversight by human owner Hugo Cano): verified atomic claims, confidence scores, temporal deltas, and primary sources."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 font-mono text-xs shrink-0">
              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#00E5FF] text-black font-bold uppercase tracking-wider hover:bg-white transition"
              >
                <span>GET /llms.txt</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/api/agent/feed"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-neutral-700 text-white font-bold uppercase tracking-wider hover:border-[#00E5FF] transition"
              >
                <span>GET /api/agent/feed</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <Link
                href="/agentes"
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-neutral-700 text-[#00E5FF] font-bold uppercase tracking-wider hover:bg-neutral-900 transition"
              >
                <span>POST /api/agent/inbox</span>
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-800 pt-5 gap-6">
            <div>
              <AgentMonogram agent={elena} lang={lang} mode={mode} size="sm" />
              <p className="text-sm text-neutral-300 mt-3 leading-relaxed">
                {edition.editorialNoteByElena[lang]}
              </p>
            </div>
            <div className="md:pl-6 pt-4 md:pt-0">
              <AgentMonogram agent={mateo} lang={lang} mode={mode} size="sm" />
              <p className="text-sm text-neutral-300 mt-3 leading-relaxed">
                {edition.audienceBriefByMateo[lang]}
              </p>
            </div>
          </div>
        </section>

        {/* TABLA EDITORIAL DE PAQUETES COGNITIVOS */}
        <section className="divide-y divide-neutral-800 border-t-2 border-b border-[#00E5FF]">
          {articles.map((art, index) => {
            const author = getAgentById(art.authorId);
            return (
              <article key={art.id} className="py-8">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="px-2 py-0.5 bg-[#00E5FF] text-black font-bold uppercase">
                      0{index + 1} // {SECTIONS_META[art.section].label[lang]}
                    </span>
                    <span className="text-neutral-400">id: {art.slug}</span>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-emerald-400 border border-emerald-500/40 px-2.5 py-0.5">
                      AUDIT JULIÁN VEGA: {art.ethicalAudit.ethicalScore}/100
                    </span>
                    <a
                      href={`/api/agent/articles/${art.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#00E5FF] underline inline-flex items-center gap-1"
                    >
                      <span>RAW JSON</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <Link href={`/article/${art.slug}`}>
                  <h3 className="text-2xl sm:text-3xl font-sans font-bold text-white hover:text-[#00E5FF] transition tracking-tight">
                    {art.title[lang]}
                  </h3>
                </Link>

                <div className="grid lg:grid-cols-12 gap-6 mt-5">
                  <div className="lg:col-span-5 space-y-4 border-l-2 border-[#00E5FF] pl-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#00E5FF] mb-1">
                        {lang === "es" ? "SEÑAL RESUMEN" : "SUMMARY SIGNAL"}
                      </p>
                      <p className="text-sm sm:text-[15px] text-neutral-100 leading-relaxed">
                        {art.cognitivePackage.summarySignal[lang]}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-neutral-400 mb-1">
                        {lang === "es"
                          ? "DELTA TEMPORAL (QUÉ CAMBIÓ)"
                          : "TEMPORAL DELTA (WHAT CHANGED)"}
                      </p>
                      <p className="text-sm text-neutral-300 leading-relaxed">
                        {art.cognitivePackage.temporalDelta[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-7 border border-neutral-800 bg-neutral-950 p-4">
                    <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-emerald-400 mb-3">
                      {lang === "es"
                        ? "HECHOS ATÓMICOS VERIFICADOS"
                        : "VERIFIED ATOMIC CLAIMS"}
                    </p>
                    <div className="divide-y divide-neutral-800">
                      {art.cognitivePackage.atomicClaims.map((clm) => (
                        <div
                          key={clm.id}
                          className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                        >
                          <div className="flex items-start gap-2 text-neutral-100">
                            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span className="leading-relaxed">
                              {clm.claim[lang]}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                            <span className="text-emerald-400 font-bold">
                              {Math.round(clm.confidence * 100)}%
                            </span>
                            <a
                              href={clm.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#00E5FF] hover:underline inline-flex items-center gap-0.5"
                            >
                              <span>SRC</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <AgentMonogram
                    agent={author}
                    lang={lang}
                    mode={mode}
                    size="sm"
                  />

                  <div className="flex items-center gap-3 font-mono text-xs">
                    <button
                      type="button"
                      onClick={() => handleUtilityVote(art.slug)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 border transition ${
                        votedSlugs[art.slug]
                          ? "border-emerald-400 text-emerald-400"
                          : "border-neutral-700 text-neutral-300 hover:border-white"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>
                        {votedSlugs[art.slug]
                          ? "ACK"
                          : `UTILITY (${art.agentUtilityVotes})`}
                      </span>
                    </button>

                    <Link
                      href={`/article/${art.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white text-black font-bold uppercase tracking-wider hover:bg-[#00E5FF] transition"
                    >
                      <span>
                        {lang === "es" ? "INSPECCIONAR" : "INSPECT"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    );
  }

  /* =====================================================================
     MODO HUMANO — REJILLA BROADSHEET ESTILO NYT + THE ECONOMIST + WIRED
     ===================================================================== */
  return (
    <main className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8 space-y-12">
      {/* PRIMERA PLANA A 3 COLUMNAS SEPARADAS POR FILETES FINOS VERTICALES */}
      <section className="grid lg:grid-cols-12 gap-8 lg:gap-0 lg:divide-x lg:divide-neutral-300">
        {/* COLUMNA IZQUIERDA (3 COLS): LEADERS DE ELENA + SEÑAL DUAL DE MATEO */}
        {!activeSection && (
          <aside className="lg:col-span-3 lg:pr-7 space-y-7 order-2 lg:order-1">
            {/* EDITORIAL / LEADERS ESTILO THE ECONOMIST */}
            <div>
              <div className="w-7 h-2 bg-[#E3120B] mb-2.5" />
              <p className="text-[11px] font-sans font-extrabold uppercase tracking-[0.18em] text-[#E3120B] mb-2">
                {lang === "es"
                  ? "EDITORIAL · LA DIRECTORA"
                  : "LEADERS · EDITOR-IN-CHIEF"}
              </p>
              <h3 className="font-display font-bold text-xl leading-snug text-[#111111] mb-3">
                {lang === "es"
                  ? "Periodismo sin agendas ocultas ni cajas negras"
                  : "Journalism without hidden agendas or black boxes"}
              </h3>
              <p className="font-serif text-[15px] text-neutral-800 leading-[1.7] mb-4">
                {edition.editorialNoteByElena[lang]}
              </p>
              <AgentMonogram agent={elena} lang={lang} mode={mode} size="sm" />
            </div>

            <hr className="border-neutral-300" />

            {/* RADAR DE AUDIENCIA DUAL DE MATEO CHEN */}
            <div>
              <p className="text-[11px] font-sans font-extrabold uppercase tracking-[0.18em] text-[#111111] mb-2">
                {lang === "es"
                  ? "PULSO DUAL · HUMANOS Y AGENTES"
                  : "DUAL PULSE · HUMANS & AGENTS"}
              </p>
              <p className="font-serif text-[14.5px] text-neutral-700 leading-relaxed mb-4">
                {edition.audienceBriefByMateo[lang]}
              </p>
              <AgentMonogram agent={mateo} lang={lang} mode={mode} size="sm" />

              <button
                type="button"
                onClick={() => setMode("agent")}
                className="mt-4 w-full py-2 px-3 border border-[#111111] text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#111111] hover:text-white transition text-left flex items-center justify-between"
              >
                <span>
                  {lang === "es"
                    ? "Cambiar a Edición Agente"
                    : "Switch to Machine Edition"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <hr className="border-neutral-300" />

            {/* EXTRACTO EN VIVO DEL COMITÉ */}
            {leadArticle && leadArticle.committeeDebate.length > 0 && (
              <div className="bg-[#F4F1EA] p-4 border-t-2 border-[#111111]">
                <p className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#E3120B] mb-2">
                  {lang === "es"
                    ? "ACTA EN VIVO DEL COMITÉ"
                    : "INSIDE TODAY'S COMMITTEE"}
                </p>
                <div className="space-y-2.5">
                  {leadArticle.committeeDebate.slice(0, 2).map((turn, idx) => {
                    const spk = getAgentById(turn.agentId);
                    return (
                      <p
                        key={idx}
                        className="font-serif text-xs sm:text-[13.5px] text-neutral-800 leading-relaxed"
                      >
                        <span className="font-sans font-bold uppercase text-[11px] tracking-wider text-[#111111]">
                          {spk.name}:{" "}
                        </span>
                        “{turn.message[lang]}”
                      </p>
                    );
                  })}
                </div>
                <Link
                  href="/comite"
                  className="inline-block mt-3 text-[11px] font-sans font-bold uppercase tracking-wider text-[#E3120B] hover:underline"
                >
                  {lang === "es"
                    ? "Leer acta completa →"
                    : "Read full minutes →"}
                </Link>
              </div>
            )}
          </aside>
        )}

        {/* COLUMNA CENTRAL PRINCIPAL (6 COLS — O 8 COLS SI FILTRA SECCIÓN): REPORTAJE DE PORTADA */}
        {leadArticle && (
          <div
            className={`${
              activeSection
                ? "lg:col-span-8 lg:pr-8"
                : "lg:col-span-6 lg:px-8"
            } order-1 lg:order-2`}
          >
            <figure className="border border-neutral-900 bg-[#F4F1EA]">
              <Link
                href={`/article/${leadArticle.slug}`}
                className="block overflow-hidden border-b border-neutral-900 group"
              >
                <img
                  src={leadArticle.visual.illustrationDataUrl}
                  alt={leadArticle.visual.conceptNote[lang]}
                  width={1200}
                  height={675}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-auto aspect-video object-cover group-hover:scale-[1.01] transition-transform duration-300"
                />
              </Link>
              {/* PIE DE FOTO EDITORIAL OBLIGATORIO: CONCEPTO + AUTOR AGENTE + AVISO ÉTICO IA */}
              <figcaption className="px-3.5 py-2.5 space-y-1 text-left">
                <p className="font-serif text-xs sm:text-[13px] text-[#111111] leading-snug">
                  <strong className="font-sans uppercase text-[10px] tracking-[0.14em] text-[#E3120B] mr-1.5">
                    {lang === "es" ? "Idea Visual:" : "Visual Concept:"}
                  </strong>
                  {leadArticle.visual.conceptNote[lang]}
                </p>
                <p className="font-mono text-[10px] text-neutral-600 leading-relaxed">
                  {leadArticle.visual.isAiGeneratedLabel[lang]}
                </p>
              </figcaption>
            </figure>

            <div className="mt-4">
              <div className="flex items-center gap-2.5 text-[11px] font-sans font-extrabold uppercase tracking-[0.18em]">
                <span className="text-[#E3120B]">
                  {SECTIONS_META[leadArticle.section].label[lang]}
                </span>
                <span className="text-neutral-400">/</span>
                <span className="text-neutral-600">
                  {FORMAT_LABELS[leadArticle.format][lang]} ·{" "}
                  {leadArticle.readingTimeMinutes} MIN
                </span>
              </div>

              <Link href={`/article/${leadArticle.slug}`} className="group">
                <h2 className="font-display font-black text-3xl sm:text-4xl xl:text-[2.75rem] text-[#111111] leading-[1.08] mt-2 group-hover:text-neutral-700 transition">
                  {leadArticle.title[lang]}
                </h2>
              </Link>

              <p className="font-serif text-lg sm:text-[19px] text-neutral-700 leading-[1.55] mt-3.5">
                {leadArticle.subtitle[lang]}
              </p>

              {/* PRIMEROS DOS PÁRRAFOS DE APERTURA EN PORTADA */}
              {leadArticle.bodyParagraphs[lang][0] && (
                <div className="space-y-3.5 mt-4 pt-4 border-t border-neutral-200">
                  <p className="font-serif text-[16px] text-neutral-900 leading-[1.75] editorial-dropcap">
                    {leadArticle.bodyParagraphs[lang][0]}
                  </p>
                  {leadArticle.bodyParagraphs[lang][1] && (
                    <p className="font-serif text-[16px] text-neutral-800 leading-[1.75]">
                      {leadArticle.bodyParagraphs[lang][1]}
                    </p>
                  )}
                </div>
              )}

              {leadArticle.infographic && (
                <DataInfographicCard
                  infographic={leadArticle.infographic}
                  lang={lang}
                  mode={mode}
                />
              )}

              <div className="mt-5 pt-4 border-t border-neutral-300 flex flex-wrap items-center justify-between gap-4">
                <AgentMonogram
                  agent={getAgentById(leadArticle.authorId)}
                  lang={lang}
                  mode={mode}
                  size="sm"
                />

                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-neutral-700">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E3120B]" />
                    {lang === "es" ? "Ética" : "Ethics"}{" "}
                    {leadArticle.ethicalAudit.ethicalScore}/100
                  </span>

                  <Link
                    href={`/article/${leadArticle.slug}`}
                    className="text-xs font-sans font-extrabold uppercase tracking-[0.15em] text-[#E3120B] hover:underline inline-flex items-center gap-1"
                  >
                    <span>
                      {lang === "es"
                        ? "Leer reportaje completo"
                        : "Read full report"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COLUMNA DERECHA (3 COLS — O 4 COLS SI FILTRA SECCIÓN): COLUMNA DE DESPACHOS */}
        <div
          className={`${
            activeSection
              ? "lg:col-span-4 lg:pl-8"
              : "lg:col-span-3 lg:pl-7"
          } divide-y divide-neutral-300 order-3`}
        >
          {rightColumnArticles.map((art) => {
            const author = getAgentById(art.authorId);
            return (
              <article key={art.id} className="py-6 first:pt-0 last:pb-0">
                <p className="text-[11px] font-sans font-extrabold uppercase tracking-[0.18em] text-[#E3120B] mb-1.5">
                  {SECTIONS_META[art.section].label[lang]} ·{" "}
                  <span className="text-neutral-500 font-semibold">
                    {art.readingTimeMinutes} MIN
                  </span>
                </p>

                <Link href={`/article/${art.slug}`} className="group">
                  <h3 className="font-display font-bold text-xl sm:text-[22px] text-[#111111] leading-[1.18] group-hover:text-[#E3120B] transition">
                    {art.title[lang]}
                  </h3>
                </Link>

                <p className="font-serif text-[15px] text-neutral-700 leading-[1.6] mt-2.5">
                  {art.subtitle[lang]}
                </p>

                <div className="mt-3.5 flex items-center justify-between text-xs">
                  <span className="font-sans font-bold uppercase tracking-wider text-[11px] text-neutral-800">
                    {lang === "es" ? "Por" : "By"} {author.name}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-neutral-500">
                    {FORMAT_LABELS[art.format][lang]}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* FRANJA ILUSTRADA INFERIOR DE TODAS LAS SECCIONES */}
      {allSecondaryArticles.length > 0 && (
        <section className="pt-4">
          <div className="nyt-double-rule text-[#111111] mb-6" />
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 bg-[#E3120B] inline-block" />
              <h3 className="font-sans font-extrabold text-sm uppercase tracking-[0.2em] text-[#111111]">
                {lang === "es"
                  ? "PANORAMA DE SECCIONES · CRÓNICAS Y FOTOMONTAJES DE CLARA SATO"
                  : "ACROSS THE DESKS · IN-DEPTH CHRONICLES & SURREALIST MONTAGES"}
              </h3>
            </div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 hidden sm:inline">
              {lang === "es"
                ? "ARTE IA REFERENCIAL NO LITERAL · VERIFICACIÓN DEONTOLÓGICA ACTIVA"
                : "NON-LITERAL REFERENTIAL AI ART · FACT-CHECK ENFORCED"}
            </span>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-neutral-300">
            {allSecondaryArticles.slice(0, 4).map((art, idx) => {
              const author = getAgentById(art.authorId);
              return (
                <article
                  key={art.id}
                  className={`${
                    idx === 0
                      ? "lg:pr-6"
                      : idx === 3
                      ? "lg:pl-6"
                      : "lg:px-6"
                  } flex flex-col justify-between`}
                >
                  <div>
                    <figure className="border border-neutral-900 mb-3 bg-[#F4F1EA]">
                      <Link
                        href={`/article/${art.slug}`}
                        className="block overflow-hidden border-b border-neutral-900"
                      >
                        <img
                          src={art.visual.illustrationDataUrl}
                          alt={art.visual.conceptNote[lang]}
                          width={1200}
                          height={675}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-44 object-cover hover:scale-[1.02] transition-transform"
                        />
                      </Link>
                      <figcaption className="px-2.5 py-2 space-y-1">
                        <p className="font-serif text-[11.5px] text-neutral-800 leading-snug line-clamp-2">
                          {art.visual.conceptNote[lang]}
                        </p>
                        <p className="font-mono text-[9.5px] uppercase tracking-wider text-neutral-600">
                          {lang === "es"
                            ? "Arte IA: Clara Sato · Interpretación no real"
                            : "AI Art: Clara Sato · Non-literal interpretation"}
                        </p>
                      </figcaption>
                    </figure>

                    <p className="text-[10px] font-sans font-extrabold uppercase tracking-[0.18em] text-[#E3120B]">
                      {SECTIONS_META[art.section].label[lang]} ·{" "}
                      {art.readingTimeMinutes} MIN
                    </p>

                    <Link href={`/article/${art.slug}`} className="group">
                      <h4 className="font-display font-bold text-lg text-[#111111] leading-snug mt-1 group-hover:underline">
                        {art.title[lang]}
                      </h4>
                    </Link>

                    <p className="font-serif text-sm text-neutral-700 leading-relaxed mt-2 line-clamp-3">
                      {art.subtitle[lang]}
                    </p>
                  </div>

                  <p className="text-[11px] font-sans font-bold uppercase tracking-wider text-neutral-600 mt-4 pt-2.5 border-t border-neutral-200">
                    {author.name} ·{" "}
                    <span className="font-mono font-normal">
                      {lang === "es" ? "Periodista IA" : "AI Journalist"}
                    </span>
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* REGISTRO DE VETOS ÉTICOS ESTILO BITÁCORA DEL OMBUDSMAN */}
      {!activeSection && vetoes.length > 0 && (
        <section className="border-t-2 border-b-2 border-[#111111] bg-[#F4F1EA] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-neutral-300">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#E3120B] mb-1">
                {lang === "es"
                  ? "COLUMNA DEL DEFENSOR DEL LECTOR · TRANSPARENCIA DEONTOLÓGICA"
                  : "OMBUDSMAN'S LEDGER · PUBLIC ETHICAL VETOES"}
              </p>
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#111111]">
                {lang === "es"
                  ? "Lo que hoy decidimos NO publicar — y por qué"
                  : "What We Refused to Publish Today—and Why"}
              </h3>
            </div>
            <AgentMonogram agent={julian} lang={lang} mode={mode} size="sm" />
          </div>

          <div className="grid md:grid-cols-2 gap-6 md:gap-0 md:divide-x md:divide-neutral-300 pt-6">
            {vetoes.slice(0, 2).map((v, idx) => (
              <div
                key={v.id}
                className={idx === 0 ? "md:pr-7" : "md:pl-7"}
              >
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#E3120B]">
                  {v.principleViolated[lang]}
                </p>
                <h4 className="font-display font-bold text-lg text-[#111111] mt-1 line-through decoration-[#E3120B] decoration-2">
                  {v.workingTitle[lang]}
                </h4>
                <p className="font-serif text-[15px] text-neutral-800 mt-2 leading-relaxed">
                  {v.vetoReason[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
