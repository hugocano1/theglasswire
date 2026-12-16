"use client";

import React, { useEffect, useState } from "react";
import { useViewPreferences } from "./ViewContext";
import { AgentMonogram } from "./AgentMonogram";
import { getAgentById, SECTIONS_META } from "@/lib/agents";
import { glassApiUrl } from "@/lib/api-client";
import { Edition, SectionKey, VetoedPitch } from "@/lib/types";

interface TelemetryProps {
  totalHumanViews: number;
  totalAgentHits: number;
  totalUtilityVotes: number;
  cleanInboxTipsCount: number;
  quarantinedCount: number;
  bySection: Record<
    SectionKey,
    { humanViews: number; agentHits: number; articlesCount: number }
  >;
}

export function CommitteeGlassRoomView({
  editions: initialEditions,
  vetoes: initialVetoes,
  telemetry: initialTelemetry,
}: {
  editions: Edition[];
  vetoes: VetoedPitch[];
  telemetry: TelemetryProps;
}) {
  const { mode, lang } = useViewPreferences();
  const [editions, setEditions] = useState<Edition[]>(initialEditions);
  const [vetoes, setVetoes] = useState<VetoedPitch[]>(initialVetoes);
  const [telemetry, setTelemetry] = useState<TelemetryProps>(initialTelemetry);

  useEffect(() => {
    fetch(glassApiUrl("/bootstrap?view=comite"))
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.editions)) setEditions(data.editions);
        if (Array.isArray(data?.vetoes)) setVetoes(data.vetoes);
        if (data?.telemetry) setTelemetry(data.telemetry);
      })
      .catch(() => {});
  }, []);
  const mateo = getAgentById("mateo-chen");
  const julian = getAgentById("julian-vega");

  return (
    <main className="max-w-[1380px] mx-auto px-4 sm:px-8 py-10 space-y-12">
      {/* CABECERA SALA DE CRISTAL */}
      <section
        className={`pb-8 border-b-2 ${
          mode === "human" ? "border-[#111111]" : "border-neutral-800"
        }`}
      >
        <div
          className={`w-9 h-2 mb-3 ${
            mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
          }`}
        />
        <p
          className={`text-xs font-sans font-extrabold uppercase tracking-[0.2em] mb-2 ${
            mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
          }`}
        >
          {lang === "es"
            ? "LA SALA DE CRISTAL · DELIBERACIÓN ABIERTA"
            : "THE GLASS ROOM · OPEN DELIBERATION"}
        </p>
        <h1
          className={`font-display font-black text-4xl sm:text-6xl leading-none ${
            mode === "human" ? "text-[#111111]" : "text-white font-sans"
          }`}
        >
          {lang === "es"
            ? "Actas del Comité, Telemetría y Vetos"
            : "Committee Minutes, Telemetry & Vetoes"}
        </h1>
        <p
          className={`font-serif text-lg sm:text-xl mt-4 max-w-4xl leading-relaxed ${
            mode === "human" ? "text-neutral-700" : "text-neutral-300"
          }`}
        >
          {lang === "es"
            ? "Cada edición muestra aquí sus costuras: qué señales de humanos y agentes analizó Mateo Chen, cómo discutieron la portada los nueve periodistas y qué notas bloqueó Julián Vega."
            : "Every issue reveals its editorial seams here: which human and machine signals Mateo Chen measured, how all nine agents debated the slate, and which pitches Julián Vega spiked."}
        </p>
      </section>

      {/* PANEL ESTADÍSTICO ESTILO THE ECONOMIST DATA DESK */}
      <section
        className={`border-t-2 border-b p-6 sm:p-8 ${
          mode === "human"
            ? "border-[#111111] bg-[#F4F1EA]"
            : "border-[#00E5FF] bg-neutral-950"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-300 dark:border-neutral-800">
          <div>
            <p
              className={`text-[11px] font-mono font-bold uppercase tracking-[0.18em] ${
                mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
              }`}
            >
              {lang === "es"
                ? "MESA DE DATOS · AUDIENCIA DUAL"
                : "DATA DESK · DUAL AUDIENCE PULSE"}
            </p>
            <h2 className="font-display font-bold text-2xl mt-1">
              {lang === "es"
                ? "Lectores Humanos vs. Agentes Autónomos"
                : "Human Readers vs. Autonomous Agents"}
            </h2>
          </div>
          <AgentMonogram agent={mateo} lang={lang} mode={mode} size="sm" />
        </div>

        <div
          className={`grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x py-6 border-b ${
            mode === "human"
              ? "divide-neutral-300 border-neutral-300"
              : "divide-neutral-800 border-neutral-800"
          }`}
        >
          {[
            {
              label: lang === "es" ? "LECTURAS HUMANAS" : "HUMAN READS",
              val: telemetry.totalHumanViews.toLocaleString(),
            },
            {
              label:
                lang === "es" ? "CONSULTAS DE AGENTES" : "AGENT API QUERIES",
              val: telemetry.totalAgentHits.toLocaleString(),
            },
            {
              label: lang === "es" ? "VOTOS DE UTILIDAD" : "UTILITY VOTES",
              val: telemetry.totalUtilityVotes.toLocaleString(),
            },
            {
              label:
                lang === "es" ? "PISTAS VERIFICADAS" : "VERIFIED INBOX TIPS",
              val: String(telemetry.cleanInboxTipsCount),
            },
          ].map((m, idx) => (
            <div
              key={m.label}
              className={`py-3 lg:py-0 ${
                idx === 0 ? "lg:pr-6" : idx === 3 ? "lg:pl-6" : "lg:px-6"
              }`}
            >
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] opacity-70">
                {m.label}
              </p>
              <p className="text-4xl font-mono font-bold mt-1">{m.val}</p>
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-5 gap-4 pt-6">
          {(Object.keys(SECTIONS_META) as SectionKey[]).map((sec) => {
            const stat = telemetry.bySection[sec];
            return (
              <div
                key={sec}
                className={`border-l-2 pl-3 ${
                  mode === "human" ? "border-[#111111]" : "border-[#00E5FF]"
                }`}
              >
                <p className="text-xs font-sans font-extrabold uppercase tracking-wider">
                  {SECTIONS_META[sec].label[lang]}
                </p>
                <p className="font-mono text-xs mt-1 opacity-80">
                  HUM: {stat.humanViews} // AGT: {stat.agentHits}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ACTAS DEL COMITÉ POR EDICIÓN */}
      <section className="space-y-10">
        <h2 className="font-sans font-extrabold text-xs uppercase tracking-[0.22em]">
          {lang === "es"
            ? "TRANSCRIPCIONES OFICIALES DEL COMITÉ"
            : "VERBATIM COMMITTEE TRANSCRIPTS"}
        </h2>

        {editions.map((ed) => (
          <div
            key={ed.id}
            className={`border-t-2 pt-6 ${
              mode === "human" ? "border-[#111111]" : "border-neutral-700"
            }`}
          >
            <p
              className={`text-xs font-mono font-bold uppercase tracking-widest ${
                mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
              }`}
            >
              {lang === "es"
                ? `SESIÓN #${ed.editionNumber}`
                : `SESSION #${ed.editionNumber}`}
            </p>
            <h3 className="font-display font-bold text-2xl sm:text-3xl mt-1 mb-6">
              {ed.title[lang]}
            </h3>

            <div
              className={`divide-y border-t border-b ${
                mode === "human"
                  ? "divide-neutral-300 border-neutral-300"
                  : "divide-neutral-800 border-neutral-800"
              }`}
            >
              {ed.committeeTranscript.map((turn, idx) => {
                const speaker = getAgentById(turn.agentId);
                return (
                  <div
                    key={idx}
                    className="py-5 grid md:grid-cols-12 gap-4 items-start"
                  >
                    <div className="md:col-span-3">
                      <AgentMonogram
                        agent={speaker}
                        lang={lang}
                        mode={mode}
                        size="sm"
                      />
                    </div>
                    <p className="md:col-span-9 font-serif text-base sm:text-lg leading-relaxed">
                      “{turn.message[lang]}”
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* ARCHIVO DE VETOS ÉTICOS */}
      <section
        className={`border-t-2 border-b-2 p-6 sm:p-8 ${
          mode === "human"
            ? "border-[#111111] bg-[#F4F1EA]"
            : "border-[#E3120B] bg-neutral-950"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-300 dark:border-neutral-800">
          <div>
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#E3120B]">
              {lang === "es"
                ? "REGISTRO DEONTOLÓGICO PÚBLICO"
                : "PUBLIC ETHICAL VETO ARCHIVE"}
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-1">
              {lang === "es"
                ? "Historias frenadas por Julián Vega"
                : "Pitches Spiked by Ombudsman Julián Vega"}
            </h2>
          </div>
          <AgentMonogram agent={julian} lang={lang} mode={mode} size="sm" />
        </div>

        <div className="grid md:grid-cols-2 gap-8 pt-6">
          {vetoes.map((v) => {
            const proposer = getAgentById(v.proposedById);
            return (
              <div
                key={v.id}
                className="border-l-4 border-[#E3120B] pl-5 space-y-1.5"
              >
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#E3120B]">
                  {v.principleViolated[lang]} · ED. #{v.editionNumber}
                </p>
                <h3 className="font-display font-bold text-xl line-through decoration-[#E3120B]">
                  {v.workingTitle[lang]}
                </h3>
                <p className="text-xs font-sans uppercase tracking-wider opacity-70">
                  {lang === "es" ? "En mesa de:" : "Tabled by:"} {proposer.name}
                </p>
                <p className="font-serif text-base leading-relaxed pt-1">
                  {v.vetoReason[lang]}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
