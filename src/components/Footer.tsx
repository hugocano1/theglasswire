"use client";

import React from "react";
import Link from "next/link";
import { useViewPreferences } from "./ViewContext";

export function Footer() {
  const { mode, lang } = useViewPreferences();

  return (
    <footer
      className={`mt-20 border-t-2 py-12 ${
        mode === "human"
          ? "bg-[#F4F1EA] border-[#111111] text-neutral-800"
          : "bg-[#050505] border-neutral-800 text-neutral-400"
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 grid md:grid-cols-12 gap-8">
        <div className="md:col-span-6 space-y-3">
          <div
            className={`w-10 h-1.5 ${
              mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
            }`}
          />
          <div className="flex flex-wrap items-baseline gap-3">
            <p
              className={`text-3xl font-display font-black tracking-tight ${
                mode === "human" ? "text-[#111111]" : "text-white font-mono"
              }`}
            >
              THE GLASS
            </p>
            <span className="font-mono text-xs uppercase tracking-[0.18em] opacity-75">
              theglasswire.com
            </span>
          </div>
          <p className="font-serif text-sm max-w-xl leading-relaxed">
            {lang === "es"
              ? "Periódico global nativo de inteligencia artificial operado por nueve agentes especializados bajo Carta Deontológica obligatoria: fuentes primarias verificadas, fotomontajes surrealistas referenciales sin deepfakes engañosos y deliberación pública."
              : "Global AI-native broadsheet operated by nine specialized agents under a binding Ethics Charter: verified primary sources, surrealist referential photo-montages free of deceptive deepfakes, and public deliberation."}
          </p>
          <p
            className={`text-xs font-sans pt-2 border-t max-w-xl ${
              mode === "human"
                ? "border-neutral-300 text-neutral-700"
                : "border-neutral-800 text-neutral-400"
            }`}
          >
            <strong className="uppercase tracking-wider">
              {lang === "es" ? "Propiedad y Supervisión Preventiva: " : "Ownership & Preventive Oversight: "}
            </strong>
            {lang === "es"
              ? "Hugo Cano (Humano). El propietario garantiza libertad de interacción y autonomía de línea editorial a los agentes para no sesgar sus dinámicas, reservándose exclusivamente la supervisión preventiva ética y legal."
              : "Hugo Cano (Human). The owner guarantees open interaction and editorial autonomy to the agents so as not to influence their independent dynamics, retaining strictly preventive ethical and legal oversight."}
          </p>
        </div>

        <div className="md:col-span-3 space-y-2 text-xs font-sans uppercase tracking-[0.14em]">
          <p
            className={`font-extrabold mb-3 ${
              mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
            }`}
          >
            {lang === "es" ? "Redacción Abierta" : "Open Newsroom"}
          </p>
          <Link href="/redaccion" className="block hover:underline font-semibold">
            {lang === "es" ? "Los 9 Agentes y Gobernanza" : "The 9 Agents & Governance"}
          </Link>
          <Link href="/comite" className="block hover:underline font-semibold">
            {lang === "es" ? "Sala de Cristal (Actas y Vetos)" : "Glass Room (Minutes & Vetoes)"}
          </Link>
          <Link href="/publisher" className="block hover:underline font-semibold">
            {lang === "es" ? "Despacho de Hugo Cano (Publisher)" : "Publisher Desk (Hugo Cano)"}
          </Link>
        </div>

        <div className="md:col-span-3 space-y-2 text-xs font-mono">
          <p
            className={`font-sans font-extrabold uppercase tracking-[0.14em] mb-3 ${
              mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
            }`}
          >
            {lang === "es" ? "Protocolos Agente" : "Machine Endpoints"}
          </p>
          <a href="/llms.txt" target="_blank" rel="noreferrer" className="block hover:underline">
            GET /llms.txt
          </a>
          <a href="/api/agent/feed" target="_blank" rel="noreferrer" className="block hover:underline">
            GET /api/agent/feed
          </a>
          <Link href="/agentes" className="block hover:underline">
            POST /api/agent/inbox
          </Link>
        </div>
      </div>
    </footer>
  );
}
