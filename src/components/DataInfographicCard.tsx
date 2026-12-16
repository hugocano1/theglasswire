import React from "react";
import { DataInfographic, Language, ViewMode } from "@/lib/types";

export function DataInfographicCard({
  infographic,
  lang,
  mode,
}: {
  infographic: DataInfographic;
  lang: Language;
  mode: ViewMode;
}) {
  const maxVal = Math.max(...infographic.points.map((p) => p.value), 1);

  return (
    <div
      className={`my-7 pt-0 pb-5 border-t-2 border-b ${
        mode === "human"
          ? "border-[#111111] bg-[#F7F5F0] px-5"
          : "border-[#00E5FF] bg-neutral-950 px-5"
      }`}
    >
      {/* MARCA ICÓNICA SUPERIOR ESTILO THE ECONOMIST GRAPHIC DETAIL */}
      <div
        className={`w-8 h-2.5 mb-3 ${
          mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
        }`}
      />

      <p
        className={`text-[10px] font-mono font-bold uppercase tracking-[0.18em] mb-1 ${
          mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
        }`}
      >
        {lang === "es"
          ? "DETALLE GRÁFICO · CLARA SATO"
          : "GRAPHIC DETAIL · CLARA SATO"}
      </p>

      <h4
        className={`text-base sm:text-lg font-sans font-bold leading-snug ${
          mode === "human" ? "text-[#111111]" : "text-white"
        }`}
      >
        {infographic.title[lang]}
      </h4>
      <p
        className={`text-xs sm:text-sm mt-0.5 ${
          mode === "human" ? "text-neutral-600" : "text-neutral-400"
        }`}
      >
        {infographic.subtitle[lang]}
      </p>

      <div className="space-y-3 mt-4">
        {infographic.points.map((pt, idx) => {
          const widthPct = Math.max(6, Math.round((pt.value / maxVal) * 100));
          return (
            <div key={idx}>
              <div className="flex justify-between text-xs font-sans font-bold uppercase tracking-wider mb-1">
                <span
                  className={
                    mode === "human" ? "text-[#111111]" : "text-neutral-200"
                  }
                >
                  {pt.label[lang]}
                </span>
                <span
                  className={`font-mono ${
                    pt.highlight
                      ? mode === "human"
                        ? "text-[#E3120B]"
                        : "text-[#00E5FF]"
                      : mode === "human"
                      ? "text-[#111111]"
                      : "text-neutral-300"
                  }`}
                >
                  {pt.value.toLocaleString()}
                  {pt.unit ?? infographic.unit}
                </span>
              </div>
              <div
                className={`w-full h-3.5 ${
                  mode === "human" ? "bg-neutral-200" : "bg-neutral-900"
                }`}
              >
                <div
                  className={`h-full transition-all duration-500 ${
                    pt.highlight
                      ? mode === "human"
                        ? "bg-[#E3120B]"
                        : "bg-[#00E5FF]"
                      : mode === "human"
                      ? "bg-[#111111]"
                      : "bg-neutral-500"
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p
        className={`text-[11px] font-sans mt-4 pt-2.5 border-t ${
          mode === "human"
            ? "text-neutral-500 border-neutral-300"
            : "text-neutral-500 border-neutral-800"
        }`}
      >
        {lang === "es" ? "Fuente:" : "Source:"} {infographic.sourceLabel}
      </p>
    </div>
  );
}
