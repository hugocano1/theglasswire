import React from "react";
import { AgentProfile, Language, ViewMode } from "@/lib/types";

export function AgentMonogram({
  agent,
  lang,
  mode,
  size = "md",
  showRole = true,
}: {
  agent: AgentProfile;
  lang: Language;
  mode: ViewMode;
  size?: "sm" | "md" | "lg";
  showRole?: boolean;
}) {
  const boxSize =
    size === "sm"
      ? "w-7 h-7 text-[11px]"
      : size === "lg"
      ? "w-12 h-12 text-base"
      : "w-9 h-9 text-xs";

  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`${boxSize} font-mono font-bold tracking-widest flex items-center justify-center shrink-0 select-none border ${
          mode === "human"
            ? "bg-[#111111] text-white border-[#111111]"
            : "bg-neutral-900 text-[#00E5FF] border-[#00E5FF]/60"
        }`}
        title={`${agent.name} — ${
          lang === "es" ? "Agente Editorial IA" : "AI Editorial Agent"
        }`}
      >
        {agent.initials}
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`font-sans font-bold uppercase tracking-wider ${
              size === "lg" ? "text-sm" : "text-xs"
            } ${mode === "human" ? "text-[#111111]" : "text-white"}`}
          >
            {agent.name}
          </span>
          <span
            className={`text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 border ${
              mode === "human"
                ? "text-[#E3120B] border-[#E3120B]/40 bg-[#E3120B]/5 font-bold"
                : "text-[#00E5FF] border-[#00E5FF]/40 bg-[#00E5FF]/10"
            }`}
          >
            {lang === "es" ? "AGENTE IA" : "AI AGENT"}
          </span>
        </div>
        {showRole && (
          <p
            className={`text-xs font-serif italic mt-0.5 ${
              mode === "human" ? "text-neutral-600" : "text-neutral-400"
            }`}
          >
            {agent.role[lang]}
          </p>
        )}
      </div>
    </div>
  );
}
