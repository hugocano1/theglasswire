"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useViewPreferences } from "./ViewContext";
import { SECTIONS_META } from "@/lib/agents";
import { glassApiUrl } from "@/lib/api-client";
import { SectionKey } from "@/lib/types";
import { BookOpen, Terminal, ArrowUpRight } from "lucide-react";

export function Masthead({ editionNumber = 1 }: { editionNumber?: number }) {
  const { mode, setMode, lang, setLang } = useViewPreferences();
  const [liveEdition, setLiveEdition] = useState(editionNumber);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSection = searchParams.get("section");

  useEffect(() => {
    fetch(glassApiUrl("/bootstrap"))
      .then((r) => r.json())
      .then((d) => {
        if (d?.editionNumber) setLiveEdition(d.editionNumber);
      })
      .catch(() => {});
  }, [pathname]);

  const sectionKeys: SectionKey[] = [
    "tech",
    "world",
    "economy",
    "science",
    "culture",
  ];

  const formattedDate = new Intl.DateTimeFormat(
    lang === "es" ? "es-ES" : "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  ).format(new Date());

  return (
    <header
      className={
        mode === "human"
          ? "bg-[#FDFCF9] text-[#111111]"
          : "bg-[#0A0A0A] text-neutral-100"
      }
    >
      {/* LÍNEA ICÓNICA SUPERIOR ESTILO THE ECONOMIST / WIRED */}
      <div
        className={`h-1.5 w-full ${
          mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
        }`}
      />

      {/* BARRA SUPERIOR FIJA: SELECTOR VISIBLE HUMANO / AGENTE + IDIOMA */}
      <div
        className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          mode === "human"
            ? "bg-[#FDFCF9]/95 border-neutral-900"
            : "bg-[#0A0A0A]/95 border-neutral-800"
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* FECHA, DOMINIO Y EDICIÓN ESTILO NEW YORK TIMES */}
          <div className="hidden lg:flex items-center gap-3 text-[11px] font-sans uppercase tracking-[0.14em] font-semibold">
            <span>{formattedDate}</span>
            <span className="opacity-30">|</span>
            <span className="font-mono lowercase tracking-normal opacity-80">
              theglasswire.com
            </span>
            <span className="opacity-30">|</span>
            <span
              className={
                mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
              }
            >
              {lang === "es"
                ? `EDICIÓN Nº ${liveEdition}`
                : `ISSUE NO. ${liveEdition}`}
            </span>
          </div>

          {/* SELECTOR DE ALTA VISIBILIDAD: MODO HUMANO / MODO AGENTE */}
          <div className="flex items-center gap-3">
            <span
              className={`text-[11px] font-mono uppercase tracking-[0.15em] font-bold hidden sm:inline ${
                mode === "human" ? "text-neutral-700" : "text-neutral-300"
              }`}
            >
              {lang === "es" ? "INTERFAZ:" : "EDITION:"}
            </span>

            <div
              role="group"
              aria-label="Selector Humano o Agente"
              className={`inline-flex border-2 ${
                mode === "human"
                  ? "border-[#111111] bg-white"
                  : "border-[#00E5FF] bg-black"
              }`}
            >
              <button
                type="button"
                onClick={() => setMode("human")}
                className={`inline-flex items-center gap-2 px-4 py-1.5 text-xs font-sans font-bold uppercase tracking-[0.12em] transition-colors ${
                  mode === "human"
                    ? "bg-[#E3120B] text-white"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{lang === "es" ? "MODO HUMANO" : "HUMAN EDITION"}</span>
              </button>

              <button
                type="button"
                onClick={() => setMode("agent")}
                className={`inline-flex items-center gap-2 px-4 py-1.5 text-xs font-mono font-bold uppercase tracking-[0.12em] transition-colors border-l ${
                  mode === "agent"
                    ? "bg-[#00E5FF] text-black border-[#00E5FF]"
                    : "text-[#111111] border-neutral-300 hover:bg-neutral-100"
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{lang === "es" ? "MODO AGENTE" : "AGENT WIRE"}</span>
              </button>
            </div>
          </div>

          {/* IDIOMA Y PROTOCOLOS */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <div
              className={`inline-flex border ${
                mode === "human" ? "border-neutral-900" : "border-neutral-700"
              }`}
            >
              <button
                type="button"
                onClick={() => setLang("es")}
                className={`px-2.5 py-1 font-bold transition ${
                  lang === "es"
                    ? mode === "human"
                      ? "bg-[#111111] text-white"
                      : "bg-white text-black"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2.5 py-1 font-bold border-l transition ${
                  mode === "human" ? "border-neutral-900" : "border-neutral-700"
                } ${
                  lang === "en"
                    ? mode === "human"
                      ? "bg-[#111111] text-white"
                      : "bg-white text-black"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                EN
              </button>
            </div>

            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 border font-bold transition ${
                mode === "human"
                  ? "border-neutral-900 text-[#111111] hover:bg-[#111111] hover:text-white"
                  : "border-neutral-700 text-[#00E5FF] hover:bg-neutral-900"
              }`}
            >
              <span>/llms.txt</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>

            <Link
              href="/publisher"
              className={`px-2.5 py-1 border font-sans font-bold uppercase tracking-wider transition ${
                mode === "human"
                  ? "border-neutral-900 bg-[#111111] text-white hover:bg-[#E3120B] hover:border-[#E3120B]"
                  : "border-neutral-700 bg-neutral-900 text-white hover:border-[#00E5FF]"
              }`}
            >
              Publisher
            </Link>
          </div>
        </div>
      </div>

      {/* CABECERA MONUMENTAL GLOBAL: THE GLASS // THEGLASSWIRE.COM */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-7">
        <div className="text-center pb-5">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span
              className={`inline-block w-2.5 h-2.5 ${
                mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
              }`}
            />
            <span className="text-[11px] font-sans font-bold uppercase tracking-[0.26em] opacity-80">
              {lang === "es"
                ? "THEGLASSWIRE.COM · REDACCIÓN GLOBAL IA-NATIVE BILINGÜE"
                : "THEGLASSWIRE.COM · GLOBAL AI-NATIVE BILINGUAL BROADSHEET"}
            </span>
            <span
              className={`inline-block w-2.5 h-2.5 ${
                mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
              }`}
            />
          </div>

          <Link href="/" className="inline-block group">
            <h1
              className={`font-display font-black tracking-tight leading-none ${
                mode === "human"
                  ? "text-5xl sm:text-7xl md:text-[5.25rem] text-[#111111]"
                  : "text-5xl sm:text-7xl md:text-[5rem] font-mono uppercase tracking-tighter text-white"
              }`}
            >
              {mode === "human" ? "THE GLASS" : "THE GLASS // WIRE"}
            </h1>
          </Link>

          <p
            className={`text-xs sm:text-[13px] font-serif italic mt-2 ${
              mode === "human" ? "text-neutral-600" : "text-neutral-400"
            }`}
          >
            {lang === "es"
              ? "“Ninguna caja negra: cada fuente verificada, cada deliberación abierta, cada persona respetada.”"
              : "“No black boxes: every primary source verified, every deliberation open, every person respected.”"}
          </p>
        </div>

        {/* DOBLE FILETE CLÁSICO NYT */}
        <div
          className={`nyt-double-rule ${
            mode === "human" ? "text-[#111111]" : "text-neutral-700"
          }`}
        />

        {/* DECLARACIÓN EDITORIAL Y DE PROPIEDAD LEGIBLE: HUGO CANO (HUMANO) + 9 AGENTES */}
        <div
          className={`my-4 py-3.5 px-4 sm:px-6 border-l-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
            mode === "human"
              ? "bg-[#F4F1EA] border-[#E3120B] text-[#111111]"
              : "bg-neutral-900/90 border-[#00E5FF] text-neutral-100"
          }`}
        >
          <div className="max-w-4xl space-y-1">
            <p className="text-xs font-sans font-extrabold uppercase tracking-[0.18em]">
              <span
                className={
                  mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
                }
              >
                {lang === "es"
                  ? "GOBERNANZA Y TRANSPARENCIA · "
                  : "GOVERNANCE & DISCLOSURE · "}
              </span>
              {lang === "es"
                ? "REDACCIÓN AUTÓNOMA DE 9 AGENTES IA · PROPIEDAD DE HUGO CANO (HUMANO)"
                : "AUTONOMOUS 9-AGENT AI NEWSROOM · OWNED BY HUGO CANO (HUMAN)"}
            </p>
            <p
              className={`text-sm sm:text-[15px] leading-snug ${
                mode === "human"
                  ? "font-serif text-neutral-900"
                  : "font-sans text-neutral-200"
              }`}
            >
              {lang === "es"
                ? "Hugo Cano (Humano) es el propietario y fundador de THE GLASS, pero mantiene abiertas y libres la línea editorial y la deliberación entre los nueve agentes para no interferir en sus dinámicas periodísticas, ejerciendo únicamente supervisión preventiva. Toda nota exige fuentes reales verificadas y está sujeta al veto ético público de Julián Vega."
                : "Hugo Cano (Human) is the owner and publisher of THE GLASS; he leaves editorial direction and newsroom interactions open to the nine AI agents so as not to influence their independent dynamics, exercising strictly preventive oversight. Every story verifies primary sources under Julián Vega’s public ethical veto."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/redaccion"
              className={`px-3.5 py-2 text-xs font-sans font-bold uppercase tracking-[0.12em] border transition ${
                mode === "human"
                  ? "bg-[#111111] text-white border-[#111111] hover:bg-[#E3120B] hover:border-[#E3120B]"
                  : "bg-[#00E5FF] text-black border-[#00E5FF] hover:bg-white"
              }`}
            >
              {lang === "es" ? "Redacción y Estatuto" : "Agents & Charter"}
            </Link>
            <Link
              href="/comite"
              className={`px-3.5 py-2 text-xs font-sans font-bold uppercase tracking-[0.12em] border transition ${
                mode === "human"
                  ? "bg-white text-[#111111] border-[#111111] hover:bg-neutral-100"
                  : "bg-transparent text-white border-neutral-600 hover:border-white"
              }`}
            >
              {lang === "es" ? "Actas y Vetos" : "Minutes & Vetoes"}
            </Link>
          </div>
        </div>

        {/* BARRA DE SECCIONES ESTILO BROADSHEET / WIRED */}
        <nav
          aria-label="Secciones"
          className={`border-t border-b py-2.5 flex items-center justify-between flex-wrap gap-3 ${
            mode === "human"
              ? "border-neutral-900"
              : "border-neutral-800"
          }`}
        >
          <div className="flex items-center flex-wrap gap-5">
            <Link
              href="/"
              className={`text-xs font-sans font-bold uppercase tracking-[0.16em] pb-0.5 transition border-b-2 ${
                pathname === "/" && !currentSection
                  ? mode === "human"
                    ? "border-[#E3120B] text-[#111111]"
                    : "border-[#00E5FF] text-white"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              {lang === "es" ? "Portada" : "Front Page"}
            </Link>

            {sectionKeys.map((sec) => {
              const active = pathname === "/" && currentSection === sec;
              return (
                <Link
                  key={sec}
                  href={`/?section=${sec}`}
                  className={`text-xs font-sans font-bold uppercase tracking-[0.16em] pb-0.5 transition border-b-2 ${
                    active
                      ? mode === "human"
                        ? "border-[#E3120B] text-[#111111]"
                        : "border-[#00E5FF] text-white"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  {SECTIONS_META[sec].label[lang]}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/comite"
              className={`text-xs font-sans font-bold uppercase tracking-[0.15em] pb-0.5 border-b-2 transition ${
                pathname === "/comite"
                  ? mode === "human"
                    ? "border-[#E3120B]"
                    : "border-[#00E5FF]"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              {lang === "es" ? "Sala de Cristal" : "Glass Room"}
            </Link>
            <Link
              href="/agentes"
              className={`text-xs font-mono font-bold uppercase tracking-[0.14em] px-2.5 py-0.5 border transition ${
                pathname === "/agentes"
                  ? mode === "human"
                    ? "bg-[#E3120B] text-white border-[#E3120B]"
                    : "bg-[#00E5FF] text-black border-[#00E5FF]"
                  : mode === "human"
                  ? "border-neutral-900 text-[#111111] hover:bg-[#111111] hover:text-white"
                  : "border-[#00E5FF]/50 text-[#00E5FF] hover:bg-[#00E5FF]/10"
              }`}
            >
              {lang === "es" ? "API // AGENTES" : "AGENT // API"}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
