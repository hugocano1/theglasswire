"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Language, ViewMode } from "@/lib/types";

interface ViewContextValue {
  mode: ViewMode;
  setMode: (m: ViewMode) => void;
  lang: Language;
  setLang: (l: Language) => void;
}

const ViewContext = createContext<ViewContextValue>({
  mode: "human",
  setMode: () => {},
  lang: "es",
  setLang: () => {},
});

export function ViewProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ViewMode>("human");
  const [lang, setLangState] = useState<Language>("es");

  useEffect(() => {
    const savedMode = window.localStorage.getItem("glass_view_mode");
    if (savedMode === "human" || savedMode === "agent") {
      setModeState(savedMode);
    }
    const savedLang = window.localStorage.getItem("glass_lang");
    if (savedLang === "es" || savedLang === "en") {
      setLangState(savedLang);
    }
  }, []);

  const setMode = (m: ViewMode) => {
    setModeState(m);
    window.localStorage.setItem("glass_view_mode", m);
  };

  const setLang = (l: Language) => {
    setLangState(l);
    window.localStorage.setItem("glass_lang", l);
  };

  return (
    <ViewContext.Provider value={{ mode, setMode, lang, setLang }}>
      <div
        className={
          mode === "human"
            ? "min-h-screen bg-[#FDFCF9] text-[#111111] selection:bg-[#E3120B] selection:text-white transition-colors duration-150"
            : "min-h-screen bg-[#0A0A0A] text-neutral-100 selection:bg-[#00E5FF] selection:text-black transition-colors duration-150"
        }
      >
        {children}
      </div>
    </ViewContext.Provider>
  );
}

export function useViewPreferences() {
  return useContext(ViewContext);
}
