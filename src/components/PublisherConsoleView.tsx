"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useViewPreferences } from "./ViewContext";
import { AGENTS, getAgentById } from "@/lib/agents";
import { glassApiUrl } from "@/lib/api-client";
import {
  Article,
  PublisherChatChannel,
  PublisherChatMessage,
} from "@/lib/types";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  Play,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";

export function PublisherConsoleView({
  initialDirective,
  hasEnvGeminiKey,
  initialArticles,
  initialElenaMessages,
  initialGroupMessages,
}: {
  initialDirective: string;
  hasEnvGeminiKey: boolean;
  initialArticles: Article[];
  initialElenaMessages: PublisherChatMessage[];
  initialGroupMessages: PublisherChatMessage[];
}) {
  const { mode, lang } = useViewPreferences();
  const router = useRouter();

  const [publisherKey, setPublisherKey] = useState("");
  const [loginInput, setLoginInput] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [liveHasCloudGeminiKey, setLiveHasCloudGeminiKey] =
    useState(hasEnvGeminiKey);
  const [specialTopic, setSpecialTopic] = useState("");
  const [sectionsCount, setSectionsCount] = useState<3 | 5>(5);
  const [directive, setDirective] = useState(initialDirective);
  const [articles, setArticles] = useState<Article[]>(initialArticles);

  // Estado Sala de Chat Privada de Hugo Cano
  const [activeChannel, setActiveChannel] =
    useState<PublisherChatChannel>("elena_direct");
  const [elenaMessages, setElenaMessages] =
    useState<PublisherChatMessage[]>(initialElenaMessages);
  const [groupMessages, setGroupMessages] =
    useState<PublisherChatMessage[]>(initialGroupMessages);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Estado Edición / Eliminación Preventiva Humana
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(
    null
  );
  const [editForm, setEditForm] = useState({
    titleEs: "",
    titleEn: "",
    subtitleEs: "",
    subtitleEn: "",
    visualConceptEs: "",
    visualConceptEn: "",
    bodyEsText: "",
    bodyEnText: "",
  });
  const [busyArticleSlug, setBusyArticleSlug] = useState<string | null>(null);

  // Estado Comité Nueva Edición
  const [runningCommittee, setRunningCommittee] = useState(false);
  const [savingDirective, setSavingDirective] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function authenticateWithKey(keyToTest: string, silent = false) {
    const trimmed = keyToTest.trim();
    if (!trimmed) {
      setIsAuthenticated(false);
      setCheckingAuth(false);
      return false;
    }
    if (!silent) {
      setLoggingIn(true);
      setAuthError(null);
    }
    try {
      const res = await fetch(glassApiUrl("/publisher/bootstrap"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publisherKey: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.authenticated) {
        if (!silent) {
          setAuthError(
            data?.error ||
              (lang === "es"
                ? "Clave de Propietario (PUBLISHER_KEY) inválida."
                : "Invalid Publisher Key.")
          );
        }
        try {
          window.localStorage.removeItem("theglasswire_publisher_key");
        } catch {
          // ignore
        }
        setIsAuthenticated(false);
        return false;
      }

      setPublisherKey(trimmed);
      try {
        window.localStorage.setItem("theglasswire_publisher_key", trimmed);
      } catch {
        // ignore
      }
      if (typeof data?.directive === "string") setDirective(data.directive);
      if (typeof data?.hasEnvGeminiKey === "boolean") {
        setLiveHasCloudGeminiKey(data.hasEnvGeminiKey);
      }
      if (Array.isArray(data?.articles)) setArticles(data.articles);
      if (Array.isArray(data?.elenaMessages)) {
        setElenaMessages(data.elenaMessages);
      }
      if (Array.isArray(data?.groupMessages)) {
        setGroupMessages(data.groupMessages);
      }
      setIsAuthenticated(true);
      setAuthError(null);
      return true;
    } catch {
      if (!silent) {
        setAuthError(
          lang === "es"
            ? "No se pudo conectar con la sala de redacción. Verifica tu conexión."
            : "Could not reach the newsroom API. Check your connection."
        );
      }
      setIsAuthenticated(false);
      return false;
    } finally {
      setCheckingAuth(false);
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    setIsAuthenticated(false);
    setPublisherKey("");
    setLoginInput("");
    setElenaMessages([]);
    setGroupMessages([]);
    setArticles([]);
    try {
      window.localStorage.removeItem("theglasswire_publisher_key");
    } catch {
      // ignore
    }
  }

  // Verificar sesión guardada del propietario al cargar la página
  useEffect(() => {
    let savedPub = "";
    try {
      const savedGemini = window.localStorage.getItem(
        "theglasswire_gemini_key"
      );
      if (savedGemini) setGeminiApiKey(savedGemini);
      savedPub = window.localStorage.getItem("theglasswire_publisher_key") || "";
    } catch {
      // ignore storage restrictions
    }

    if (savedPub) {
      void authenticateWithKey(savedPub, true);
    } else {
      setCheckingAuth(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePublisherKeyChange(val: string) {
    setPublisherKey(val);
    try {
      if (val.trim()) {
        window.localStorage.setItem("theglasswire_publisher_key", val.trim());
      } else {
        window.localStorage.removeItem("theglasswire_publisher_key");
      }
    } catch {
      // ignore
    }
  }

  function handleGeminiKeyChange(val: string) {
    setGeminiApiKey(val);
    try {
      if (val.trim()) {
        window.localStorage.setItem("theglasswire_gemini_key", val.trim());
      } else {
        window.localStorage.removeItem("theglasswire_gemini_key");
      }
    } catch {
      // ignore
    }
  }

  const currentMessages =
    activeChannel === "elena_direct" ? elenaMessages : groupMessages;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages.length, activeChannel]);

  const inputClass = `w-full border px-3.5 py-2.5 text-sm rounded-none focus:outline-none ${
    mode === "human"
      ? "bg-white border-neutral-900 text-[#111111]"
      : "bg-black border-neutral-700 text-white focus:border-[#00E5FF]"
  }`;

  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;

    setSendingChat(true);
    setChatError(null);

    try {
      const res = await fetch(glassApiUrl("/publisher/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publisherKey,
          geminiApiKey: geminiApiKey.trim() || undefined,
          channel: activeChannel,
          message: chatInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChatError(data.error || "No se pudo enviar el mensaje.");
      } else {
        const appended: PublisherChatMessage[] = [
          data.ownerMessage,
          ...(data.agentReplies || []),
        ];
        if (activeChannel === "elena_direct") {
          setElenaMessages((prev) => [...prev, ...appended]);
        } else {
          setGroupMessages((prev) => [...prev, ...appended]);
        }
        setChatInput("");
        if (typeof data.directive === "string") {
          setDirective(data.directive);
        }
        if (Array.isArray(data.articles)) {
          setArticles(data.articles);
        }
        router.refresh();
      }
    } catch {
      setChatError("Error de conexión con la sala de redacción.");
    } finally {
      setSendingChat(false);
    }
  }

  async function handleResetChat() {
    setChatError(null);
    try {
      const res = await fetch(glassApiUrl("/publisher/chat"), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publisherKey,
          channel: activeChannel,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.messages)) {
        if (activeChannel === "elena_direct") {
          setElenaMessages(data.messages);
        } else {
          setGroupMessages(data.messages);
        }
      }
    } catch {
      setChatError("No se pudo limpiar el historial.");
    }
  }

  function insertMention(tag: string) {
    setChatInput((prev) => (prev ? `${prev} ${tag} ` : `${tag} `));
  }

  function openPreventiveEditor(art: Article) {
    setEditingSlug(art.slug);
    setConfirmDeleteSlug(null);
    setEditForm({
      titleEs: art.title.es,
      titleEn: art.title.en,
      subtitleEs: art.subtitle.es,
      subtitleEn: art.subtitle.en,
      visualConceptEs: art.visual.conceptNote.es,
      visualConceptEn: art.visual.conceptNote.en,
      bodyEsText: art.bodyParagraphs.es.join("\n\n"),
      bodyEnText: art.bodyParagraphs.en.join("\n\n"),
    });
  }

  async function handleSaveArticleEdit(slug: string) {
    setBusyArticleSlug(slug);
    setErrorMessage(null);
    try {
      const res = await fetch(glassApiUrl("/publisher/articles"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publisherKey,
          slug,
          edits: {
            titleEs: editForm.titleEs,
            titleEn: editForm.titleEn,
            subtitleEs: editForm.subtitleEs,
            subtitleEn: editForm.subtitleEn,
            visualConceptEs: editForm.visualConceptEs,
            visualConceptEn: editForm.visualConceptEn,
            bodyParagraphsEs: editForm.bodyEsText
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean),
            bodyParagraphsEn: editForm.bodyEnText
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean),
          },
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.articles)) {
        setArticles(data.articles);
        setEditingSlug(null);
        setStatusMessage(
          lang === "es"
            ? `Ajuste preventivo guardado sobre "${slug}".`
            : `Preventive adjustment saved for "${slug}".`
        );
        router.refresh();
      } else {
        setErrorMessage(data.error || "No se pudo guardar el ajuste.");
      }
    } finally {
      setBusyArticleSlug(null);
    }
  }

  async function handleToggleHideArticle(slug: string, hide: boolean) {
    setBusyArticleSlug(slug);
    try {
      const res = await fetch(glassApiUrl("/publisher/articles"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publisherKey, slug, hide }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.articles)) {
        setArticles(data.articles);
        router.refresh();
      }
    } finally {
      setBusyArticleSlug(null);
    }
  }

  async function handleDeleteArticle(slug: string) {
    setBusyArticleSlug(slug);
    try {
      const res = await fetch(glassApiUrl("/publisher/articles"), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publisherKey, slug }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.articles)) {
        setArticles(data.articles);
        setConfirmDeleteSlug(null);
        setStatusMessage(
          lang === "es"
            ? `Artículo "${slug}" eliminado preventivamente.`
            : `Article "${slug}" preventively deleted.`
        );
        router.refresh();
      }
    } finally {
      setBusyArticleSlug(null);
    }
  }

  async function handleRunCommittee(e: React.FormEvent) {
    e.preventDefault();
    setRunningCommittee(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const res = await fetch(glassApiUrl("/publisher/committee"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publisherKey,
          geminiApiKey: geminiApiKey.trim() || undefined,
          specialTopic: specialTopic.trim() || undefined,
          sectionsCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "No se pudo ejecutar el comité.");
      } else {
        setStatusMessage(
          lang === "es"
            ? `Edición Nº ${data.editionNumber} de THE GLASS publicada: ${data.articlesCount} reportajes profundos verificados y ${data.vetoesCount} vetos éticos registrados.`
            : `THE GLASS Issue No. ${data.editionNumber} published: ${data.articlesCount} in-depth verified reports and ${data.vetoesCount} ethical vetoes logged.`
        );
        router.refresh();
      }
    } catch {
      setErrorMessage("Error de red al convocar el comité.");
    } finally {
      setRunningCommittee(false);
    }
  }

  async function handleSaveDirective() {
    setSavingDirective(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch(glassApiUrl("/publisher/committee"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publisherKey, directive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Error al guardar.");
      } else {
        setStatusMessage(
          lang === "es"
            ? "Marco preventivo actualizado para conocimiento del Comité."
            : "Preventive oversight framework updated for the Committee."
        );
      }
    } finally {
      setSavingDirective(false);
    }
  }

  if (checkingAuth) {
    return (
      <main className="max-w-lg mx-auto px-4 sm:px-8 py-24 text-center space-y-4">
        <Loader2 className="w-6 h-6 animate-spin mx-auto opacity-70" />
        <p className="text-xs font-mono uppercase tracking-[0.2em] opacity-70">
          {lang === "es"
            ? "Verificando credenciales del propietario..."
            : "Verifying owner credentials..."}
        </p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="max-w-lg mx-auto px-4 sm:px-8 py-16">
        <section
          className={`p-8 border-2 ${
            mode === "human"
              ? "bg-[#FDFCF9] border-[#111111] text-[#111111]"
              : "bg-[#0A0A0A] border-neutral-800 text-white"
          }`}
        >
          <div
            className={`w-9 h-2 mb-4 ${
              mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
            }`}
          />
          <p
            className={`text-xs font-mono font-bold uppercase tracking-[0.2em] mb-2 ${
              mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
            }`}
          >
            {lang === "es"
              ? "ACCESO PRIVADO // PROPIETARIO"
              : "PRIVATE ACCESS // OWNER"}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight mb-3">
            {lang === "es"
              ? "Sala del Propietario"
              : "Publisher's Private Room"}
          </h1>
          <p className="text-sm opacity-80 leading-relaxed mb-6">
            {lang === "es"
              ? "Espacio restringido exclusivamente para Hugo Cano. Ingresa tu Clave de Propietario (PUBLISHER_KEY) para acceder al chat privado con Elena Morales, el chat grupal con los 9 agentes y el panel preventivo."
              : "Restricted exclusively to Hugo Cano. Enter your Publisher Key (PUBLISHER_KEY) to access the private chat with Elena Morales, the 9-agent newsroom chat, and preventive controls."}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void authenticateWithKey(loginInput, false);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider mb-1.5 opacity-80">
                PUBLISHER_KEY
              </label>
              <input
                type="password"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="••••••••••••••••"
                autoFocus
                required
                className={inputClass}
              />
            </div>

            {authError && (
              <div className="p-3 border border-[#E3120B] text-[#E3120B] text-xs font-mono">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn || !loginInput.trim()}
              className={`w-full py-3 px-4 text-xs font-mono font-bold uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${
                mode === "human"
                  ? "bg-[#111111] text-white hover:bg-[#E3120B]"
                  : "bg-[#00E5FF] text-black hover:bg-white"
              }`}
            >
              {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
              {lang === "es" ? "Ingresar a la Sala" : "Enter Private Room"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-neutral-300/40 text-xs font-mono">
            <Link href="/" className="underline opacity-75 hover:opacity-100">
              ← {lang === "es" ? "Volver a portada pública" : "Back to public front page"}
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-12">
      {/* CABECERA Y CREDENCIALES DEL PROPIETARIO */}
      <section
        className={`pb-8 border-b-2 ${
          mode === "human" ? "border-[#111111]" : "border-neutral-800"
        }`}
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <div
            className={`w-9 h-2 ${
              mode === "human" ? "bg-[#E3120B]" : "bg-[#00E5FF]"
            }`}
          />
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-mono uppercase tracking-wider px-3 py-1.5 border border-current opacity-75 hover:opacity-100"
          >
            {lang === "es" ? "Bloquear / Cerrar sesión" : "Lock / Sign out"}
          </button>
        </div>
        <p
          className={`text-xs font-mono font-bold uppercase tracking-[0.2em] mb-2 ${
            mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
          }`}
        >
          {lang === "es"
            ? "PROPIETARIO: HUGO CANO (HUMANO) · DESPACHO PRIVADO Y SUPERVISIÓN PREVENTIVA"
            : "OWNER: HUGO CANO (HUMAN) · PRIVATE DESK & PREVENTIVE OVERSIGHT"}
        </p>
        <h1
          className={`font-display font-black text-4xl sm:text-5xl leading-none ${
            mode === "human" ? "text-[#111111]" : "text-white font-sans"
          }`}
        >
          {lang === "es"
            ? "Sala del Propietario · THE GLASS"
            : "Owner's Newsroom Desk · THE GLASS"}
        </h1>
        <p className="font-serif text-lg mt-3 opacity-85 leading-relaxed max-w-4xl">
          {lang === "es"
            ? "Conversa 1 a 1 con la Directora Editorial Elena Morales, abre debate grupal con los 9 periodistas y ejerce tu supervisión preventiva: tanto los agentes por instrucción tuya en el chat como tú directamente en el listado inferior pueden ajustar, pausar o eliminar piezas publicadas."
            : "Converse 1-on-1 with Editor-in-Chief Elena Morales, convene a group debate with all 9 journalists, and exercise preventive oversight—applying live edits, holds, or deletions either via chat or directly in the ledger below."}
        </p>

        <div className="grid md:grid-cols-2 gap-5 mt-6">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest mb-1">
              PUBLISHER_KEY (ACCESO PROPIETARIO)
            </label>
            <input
              type="password"
              value={publisherKey}
              onChange={(e) => handlePublisherKeyChange(e.target.value)}
              placeholder="Ingresa tu PUBLISHER_KEY privada"
              className={`${inputClass} font-mono text-xs`}
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest mb-1">
              {liveHasCloudGeminiKey
                ? "GEMINI_API_KEY (CIFRADA Y ACTIVA EN SUPABASE CLOUD ✓)"
                : "GEMINI_API_KEY (OPCIONAL SI YA ESTÁ EN SUPABASE)"}
            </label>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => handleGeminiKeyChange(e.target.value)}
              placeholder={
                liveHasCloudGeminiKey
                  ? "Activa en Supabase Cloud Secrets ✓ (deja vacío o sobreescribe)"
                  : "AIza..."
              }
              className={`${inputClass} font-mono text-xs`}
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          1. SALA DE CHAT DIRECTO (1:1 ELENA MORALES) Y GRUPAL (LOS 9 AGENTES)
         ===================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p
              className={`text-[11px] font-mono font-bold uppercase tracking-[0.18em] ${
                mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
              }`}
            >
              {lang === "es"
                ? "1. COMUNICACIÓN DIRECTA CON LA REDACCIÓN"
                : "1. DIRECT NEWSROOM CHANNEL"}
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-0.5">
              {lang === "es"
                ? "Chat con Elena Morales y Mesa Grupal de los 9 Periodistas"
                : "1-on-1 With Elena Morales & 9-Journalist Plenary Chat"}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleResetChat}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-[11px] font-mono uppercase tracking-wider transition ${
              mode === "human"
                ? "border-neutral-400 text-neutral-700 hover:border-[#111111] hover:text-[#111111]"
                : "border-neutral-700 text-neutral-400 hover:border-white hover:text-white"
            }`}
          >
            <RotateCcw className="w-3 h-3" />
            <span>
              {lang === "es" ? "Reiniciar este canal" : "Reset this channel"}
            </span>
          </button>
        </div>

        {/* SELECTOR DE CANAL: 1:1 DIRECTORA vs CHAT GRUPAL 9 PERIODISTAS */}
        <div
          className={`grid sm:grid-cols-2 border-2 ${
            mode === "human" ? "border-[#111111]" : "border-[#00E5FF]"
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveChannel("elena_direct")}
            className={`p-4 text-left flex items-center gap-3.5 transition ${
              activeChannel === "elena_direct"
                ? mode === "human"
                  ? "bg-[#111111] text-white"
                  : "bg-[#00E5FF] text-black"
                : mode === "human"
                ? "bg-white text-[#111111] hover:bg-[#F4F1EA]"
                : "bg-neutral-950 text-neutral-300 hover:bg-neutral-900"
            }`}
          >
            <MessageSquare className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-sans font-extrabold text-xs uppercase tracking-[0.15em]">
                {lang === "es"
                  ? "DESPACHO DIRECTO 1 A 1 · ELENA MORALES"
                  : "1-ON-1 DESK · ELENA MORALES"}
              </p>
              <p className="font-serif text-xs opacity-85 mt-0.5">
                {lang === "es"
                  ? "Conversar en privado con la Directora Editorial, dar lineamientos o pedir correcciones."
                  : "Private dialogue with the Editor-in-Chief for guidance and editorial adjustments."}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveChannel("newsroom_group")}
            className={`p-4 text-left flex items-center gap-3.5 border-t sm:border-t-0 sm:border-l transition ${
              mode === "human" ? "border-[#111111]" : "border-[#00E5FF]"
            } ${
              activeChannel === "newsroom_group"
                ? mode === "human"
                  ? "bg-[#E3120B] text-white"
                  : "bg-[#00E5FF] text-black"
                : mode === "human"
                ? "bg-white text-[#111111] hover:bg-[#F4F1EA]"
                : "bg-neutral-950 text-neutral-300 hover:bg-neutral-900"
            }`}
          >
            <Users className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-sans font-extrabold text-xs uppercase tracking-[0.15em]">
                {lang === "es"
                  ? "CHAT GRUPAL PLENARIO · LOS 9 PERIODISTAS"
                  : "GROUP NEWSROOM CHAT · ALL 9 AGENTS"}
              </p>
              <p className="font-serif text-xs opacity-85 mt-0.5">
                {lang === "es"
                  ? "Debatir en grupo con toda la redacción, cuestionar fuentes y acordar ajustes en vivo."
                  : "Debate with all 9 editorial agents, challenge angles, and execute live fixes."}
              </p>
            </div>
          </button>
        </div>

        {/* BARRA DE MENCIONES RÁPIDAS EN EL CHAT GRUPAL DE LOS 9 */}
        {activeChannel === "newsroom_group" && (
          <div
            className={`p-3 border flex flex-wrap items-center gap-2 ${
              mode === "human"
                ? "bg-[#F4F1EA] border-neutral-300"
                : "bg-neutral-950 border-neutral-800"
            }`}
          >
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-70 mr-1">
              {lang === "es" ? "INTERPELAR EN SALA:" : "MENTION IN ROOM:"}
            </span>
            <button
              type="button"
              onClick={() => insertMention("@Todos")}
              className={`px-2 py-0.5 text-[11px] font-mono font-bold border transition ${
                mode === "human"
                  ? "border-[#111111] bg-[#111111] text-white hover:bg-[#E3120B] hover:border-[#E3120B]"
                  : "border-[#00E5FF] bg-[#00E5FF] text-black"
              }`}
            >
              @Todos (9)
            </button>
            {AGENTS.map((ag) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => insertMention(`@${ag.name}`)}
                className={`px-2 py-0.5 text-[11px] font-mono border transition ${
                  mode === "human"
                    ? "border-neutral-400 bg-white text-[#111111] hover:border-[#111111]"
                    : "border-neutral-700 bg-black text-neutral-200 hover:border-[#00E5FF]"
                }`}
                title={ag.role[lang]}
              >
                <span className="font-bold">{ag.initials}</span> ·{" "}
                {ag.name.split(" ")[0]}
              </button>
            ))}
          </div>
        )}

        {/* VENTANA DE MENSAJES DEL CHAT */}
        <div
          className={`border-2 flex flex-col ${
            mode === "human"
              ? "border-[#111111] bg-[#FDFCF9]"
              : "border-neutral-800 bg-[#070707]"
          }`}
        >
          <div className="max-h-[480px] overflow-y-auto p-5 space-y-5 divide-y divide-neutral-200 dark:divide-neutral-900">
            {currentMessages.map((msg) => {
              const isOwner = msg.senderType === "owner_human";
              const agentObj = !isOwner ? getAgentById(msg.senderId) : null;
              const initials = isOwner ? "HC" : agentObj?.initials ?? "AG";

              return (
                <div key={msg.id} className="pt-4 first:pt-0">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 shrink-0 font-mono font-bold text-xs tracking-wider flex items-center justify-center border ${
                        isOwner
                          ? mode === "human"
                            ? "bg-[#E3120B] text-white border-[#E3120B]"
                            : "bg-white text-black border-white"
                          : mode === "human"
                          ? "bg-[#111111] text-white border-[#111111]"
                          : "bg-neutral-950 text-[#00E5FF] border-[#00E5FF]"
                      }`}
                    >
                      {initials}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-sans font-extrabold text-sm">
                          {msg.senderName}
                        </span>
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider ${
                            isOwner
                              ? mode === "human"
                                ? "text-[#E3120B] font-bold"
                                : "text-amber-300 font-bold"
                              : "opacity-65"
                          }`}
                        >
                          {msg.senderRole[lang]}
                        </span>
                      </div>

                      <p className="font-serif text-[15.5px] sm:text-base leading-relaxed mt-1.5 whitespace-pre-line">
                        {msg.content}
                      </p>

                      {msg.appliedAction && (
                        <div
                          className={`mt-3 p-3 border-l-4 flex items-start gap-2.5 text-xs font-mono ${
                            mode === "human"
                              ? "bg-[#F4F1EA] border-emerald-700 text-emerald-950"
                              : "bg-emerald-950/30 border-emerald-400 text-emerald-200"
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold uppercase tracking-wider block">
                              {lang === "es"
                                ? `ACCIÓN EJECUTADA EN SISTEMA (${msg.appliedAction.actionType})`
                                : `LIVE ACTION EXECUTED (${msg.appliedAction.actionType})`}
                            </span>
                            <span className="font-sans text-xs">
                              {msg.appliedAction.summary[lang]}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {sendingChat && (
              <div className="pt-4 flex items-center gap-2.5 text-xs font-mono opacity-75">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {activeChannel === "elena_direct"
                    ? lang === "es"
                      ? "Elena Morales está revisando la edición y redactando su respuesta..."
                      : "Elena Morales is reviewing the edition and replying..."
                    : lang === "es"
                    ? "Los periodistas convocados están deliberando tu mensaje en la sala..."
                    : "The newsroom agents are debating your message..."}
                </span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* FORMULARIO DE ENVÍO AL CHAT */}
          <form
            onSubmit={handleSendChat}
            className={`border-t p-4 space-y-3 ${
              mode === "human"
                ? "bg-[#F4F1EA] border-[#111111]"
                : "bg-neutral-950 border-neutral-800"
            }`}
          >
            <textarea
              rows={3}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                activeChannel === "elena_direct"
                  ? lang === "es"
                    ? "Escribe a Elena Morales... (Ej: 'Elena, me preocupa cómo enfocamos el tema tarifario en Economía, ¿qué opinas?' o 'Elena, ajusta el subtítulo de la nota de tecnología para resaltar las universidades latinoamericanas')"
                    : "Write to Elena Morales..."
                  : lang === "es"
                  ? "Habla con los 9 periodistas... (Ej: '@Todos ¿qué historia importante estamos pasando por alto hoy en América Latina?' o '@Camila y @Julián ajusten el último párrafo de la crónica de lectura para mencionar también Perú')"
                  : "Address the 9-agent newsroom..."
              }
              className={`${inputClass} font-serif text-base`}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() =>
                    setChatInput(
                      activeChannel === "elena_direct"
                        ? "Elena, hazme una evaluación franca de las 5 notas actuales: ¿cuál tiene el ángulo más fuerte y cuál deberíamos profundizar en la próxima edición?"
                        : "@Todos Quiero escuchar a varios de ustedes: ¿cómo nos aseguramos de que ninguna crónica caiga en lugares comunes y qué cruces con Latinoamérica proponen para la siguiente edición?"
                    )
                  }
                  className="underline opacity-75 hover:opacity-100 text-left"
                >
                  {lang === "es"
                    ? "+ Cargar pregunta de debate sugerida"
                    : "+ Insert sample debate prompt"}
                </button>
              </div>

              <button
                type="submit"
                disabled={sendingChat || !chatInput.trim()}
                className={`inline-flex items-center gap-2 px-6 py-2.5 font-sans text-xs font-extrabold uppercase tracking-[0.15em] transition ${
                  mode === "human"
                    ? "bg-[#111111] text-white hover:bg-[#E3120B]"
                    : "bg-[#00E5FF] text-black hover:bg-white"
                } disabled:opacity-50`}
              >
                {sendingChat ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>
                  {activeChannel === "elena_direct"
                    ? lang === "es"
                      ? "Enviar a Elena Morales"
                      : "Send to Elena"
                    : lang === "es"
                    ? "Enviar a la Mesa de los 9"
                    : "Send to 9-Agent Room"}
                </span>
              </button>
            </div>

            {chatError && (
              <div className="border-l-4 border-[#E3120B] pl-3 py-1.5 text-xs font-serif text-[#E3120B]">
                {chatError}
              </div>
            )}
          </form>
        </div>
      </section>

      {/* =====================================================================
          2. MESA DIRECTA DE SUPERVISIÓN PREVENTIVA HUMANA (EDITAR / PAUSAR / ELIMINAR)
         ===================================================================== */}
      <section className="space-y-4 pt-2">
        <div>
          <p
            className={`text-[11px] font-mono font-bold uppercase tracking-[0.18em] ${
              mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
            }`}
          >
            {lang === "es"
              ? "2. CONTROL PREVENTIVO DIRECTO DE HUGO CANO (HUMANO)"
              : "2. DIRECT HUMAN PREVENTIVE OVERSIGHT LEDGER"}
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl mt-0.5">
            {lang === "es"
              ? `Artículos en Base de Datos (${articles.length}) — Ajustar, Pausar o Eliminar`
              : `Articles in Database (${articles.length}) — Edit, Hold, or Delete`}
          </h2>
        </div>

        {statusMessage && (
          <div className="border-l-4 border-emerald-600 pl-4 py-2 text-sm font-serif">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="border-l-4 border-[#E3120B] pl-4 py-2 text-sm font-serif text-[#E3120B]">
            {errorMessage}
          </div>
        )}

        <div
          className={`divide-y border-t-2 border-b ${
            mode === "human"
              ? "divide-neutral-300 border-[#111111]"
              : "divide-neutral-800 border-neutral-700"
          }`}
        >
          {articles.map((a) => {
            const author = getAgentById(a.authorId);
            const isEditing = editingSlug === a.slug;
            const isConfirmingDelete = confirmDeleteSlug === a.slug;
            const isBusy = busyArticleSlug === a.slug;

            return (
              <div key={a.id} className="py-4 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span
                        className={`uppercase font-bold ${
                          mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
                        }`}
                      >
                        ED.#{a.editionNumber} // {a.section}
                      </span>
                      <span className="opacity-65">· {author.name}</span>
                      <span className="opacity-65">
                        · HUM:{a.humanViews} AGT:{a.agentHits}
                      </span>
                      {a.hidden && (
                        <span className="px-2 py-0.5 bg-[#E3120B] text-white font-bold uppercase text-[10px]">
                          {lang === "es"
                            ? "EN PAUSA PREVENTIVA (OCULTO)"
                            : "ON PREVENTIVE HOLD (HIDDEN)"}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/article/${a.slug}`}
                      className={`font-display font-bold text-lg sm:text-xl block hover:underline ${
                        a.hidden ? "line-through opacity-60" : ""
                      }`}
                    >
                      {a.title[lang]}
                    </Link>
                  </div>

                  {/* BOTONES PREVENTIVOS DIRECTOS */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 font-mono text-xs">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        isEditing
                          ? setEditingSlug(null)
                          : openPreventiveEditor(a)
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-bold uppercase transition ${
                        mode === "human"
                          ? "border-[#111111] bg-white text-[#111111] hover:bg-[#111111] hover:text-white"
                          : "border-neutral-700 bg-neutral-900 text-white hover:border-[#00E5FF]"
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{lang === "es" ? "Ajustar" : "Edit"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleToggleHideArticle(a.slug, !a.hidden)
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-bold uppercase transition ${
                        a.hidden
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : mode === "human"
                          ? "border-neutral-500 text-neutral-800 hover:border-[#111111]"
                          : "border-neutral-700 text-neutral-300 hover:border-white"
                      }`}
                    >
                      {a.hidden ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{lang === "es" ? "Restaurar" : "Restore"}</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{lang === "es" ? "Pausar" : "Hold"}</span>
                        </>
                      )}
                    </button>

                    {!isConfirmingDelete ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setConfirmDeleteSlug(a.slug);
                          setEditingSlug(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E3120B] text-[#E3120B] font-bold uppercase hover:bg-[#E3120B] hover:text-white transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{lang === "es" ? "Eliminar" : "Delete"}</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteArticle(a.slug)}
                          className="px-3 py-1.5 bg-[#E3120B] text-white font-bold uppercase"
                        >
                          {lang === "es"
                            ? "¿Confirmar borrado?"
                            : "Confirm delete?"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlug(null)}
                          className="p-1.5 border border-neutral-500"
                          aria-label="Cancelar"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* PANEL DESPLEGABLE DE EDICIÓN PREVENTIVA BILINGÜE */}
                {isEditing && (
                  <div
                    className={`p-5 border space-y-4 ${
                      mode === "human"
                        ? "bg-[#F4F1EA] border-[#111111]"
                        : "bg-neutral-950 border-[#00E5FF]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-mono font-bold uppercase tracking-wider">
                        {lang === "es"
                          ? `EDICIÓN PREVENTIVA DIRECTA · ${a.slug}`
                          : `DIRECT PREVENTIVE EDIT · ${a.slug}`}
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingSlug(null)}
                        className="text-xs font-mono underline"
                      >
                        {lang === "es" ? "Cerrar" : "Close"}
                      </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          TITULAR (ES)
                        </label>
                        <input
                          type="text"
                          value={editForm.titleEs}
                          onChange={(e) =>
                            setEditForm({ ...editForm, titleEs: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          HEADLINE (EN)
                        </label>
                        <input
                          type="text"
                          value={editForm.titleEn}
                          onChange={(e) =>
                            setEditForm({ ...editForm, titleEn: e.target.value })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          SUBTÍTULO (ES)
                        </label>
                        <textarea
                          rows={2}
                          value={editForm.subtitleEs}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              subtitleEs: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          SUBTITLE (EN)
                        </label>
                        <textarea
                          rows={2}
                          value={editForm.subtitleEn}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              subtitleEn: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          PIE DE FOTO CLARA SATO (ES)
                        </label>
                        <textarea
                          rows={2}
                          value={editForm.visualConceptEs}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              visualConceptEs: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          CLARA SATO PHOTO CAPTION (EN)
                        </label>
                        <textarea
                          rows={2}
                          value={editForm.visualConceptEn}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              visualConceptEn: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          CUERPO EN ESPAÑOL (SEPARAR PÁRRAFOS CON LÍNEA EN BLANCO)
                        </label>
                        <textarea
                          rows={8}
                          value={editForm.bodyEsText}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              bodyEsText: e.target.value,
                            })
                          }
                          className={`${inputClass} font-serif`}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase mb-1">
                          ENGLISH BODY (SEPARATE PARAGRAPHS WITH BLANK LINE)
                        </label>
                        <textarea
                          rows={8}
                          value={editForm.bodyEnText}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              bodyEnText: e.target.value,
                            })
                          }
                          className={`${inputClass} font-serif`}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSaveArticleEdit(a.slug)}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-sans font-extrabold uppercase tracking-wider ${
                        mode === "human"
                          ? "bg-[#111111] text-white hover:bg-[#E3120B]"
                          : "bg-[#00E5FF] text-black hover:bg-white"
                      }`}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>
                        {lang === "es"
                          ? "Guardar Ajuste Preventivo"
                          : "Save Preventive Edit"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. CONVOCAR NUEVA EDICIÓN COMPLETA Y MARCO PREVENTIVO GENERAL
         ===================================================================== */}
      <div className="grid lg:grid-cols-12 gap-8 pt-2">
        <form
          onSubmit={handleRunCommittee}
          className={`lg:col-span-7 border-t-2 p-6 space-y-5 ${
            mode === "human"
              ? "border-[#111111] bg-[#F4F1EA]"
              : "border-[#00E5FF] bg-neutral-950"
          }`}
        >
          <p
            className={`text-[11px] font-mono font-bold uppercase tracking-[0.18em] ${
              mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
            }`}
          >
            3. NUEVA EDICIÓN COMPLETA
          </p>
          <h2 className="font-display font-bold text-2xl">
            {lang === "es"
              ? "Convocar Ciclo Autónomo de Edición"
              : "Trigger Full Autonomous Edition Cycle"}
          </h2>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono uppercase tracking-widest mb-1">
                {lang === "es"
                  ? "SUGERENCIA TEMÁTICA ABIERTA (OPCIONAL)"
                  : "OPEN DOSSIER FOCUS (OPTIONAL)"}
              </label>
              <input
                type="text"
                value={specialTopic}
                onChange={(e) => setSpecialTopic(e.target.value)}
                placeholder={
                  lang === "es"
                    ? "Vacío = pauta 100% libre de los 9 agentes"
                    : "Blank = 100% free agent-selected slate"
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest mb-1">
                {lang === "es" ? "ALCANCE" : "SCOPE"}
              </label>
              <select
                value={sectionsCount}
                onChange={(e) =>
                  setSectionsCount(Number(e.target.value) === 3 ? 3 : 5)
                }
                className={`${inputClass} font-sans font-bold`}
              >
                <option value={5}>
                  {lang === "es" ? "5 Secciones" : "All 5 Desks"}
                </option>
                <option value={3}>
                  {lang === "es" ? "3 Secciones" : "3 Desks"}
                </option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={runningCommittee}
            className={`inline-flex items-center gap-2.5 px-6 py-3 font-sans text-xs font-extrabold uppercase tracking-[0.16em] transition ${
              mode === "human"
                ? "bg-[#E3120B] text-white hover:bg-[#111111]"
                : "bg-[#00E5FF] text-black hover:bg-white"
            } disabled:opacity-60`}
          >
            {runningCommittee ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {lang === "es"
                    ? "Comité investigando e ilustrando (45-75s)..."
                    : "Committee researching & illustrating (45-75s)..."}
                </span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>
                  {lang === "es"
                    ? "Publicar Nueva Edición"
                    : "Publish New Edition"}
                </span>
              </>
            )}
          </button>
        </form>

        <section
          className={`lg:col-span-5 border-t-2 p-6 space-y-4 ${
            mode === "human"
              ? "border-[#111111] bg-white"
              : "border-neutral-700 bg-neutral-950"
          }`}
        >
          <p
            className={`text-[11px] font-mono font-bold uppercase tracking-[0.18em] ${
              mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
            }`}
          >
            4. ESTATUTO PREVENTIVO VIGENTE
          </p>
          <h2 className="font-display font-bold text-2xl">
            {lang === "es"
              ? "Marco de Supervisión Preventiva"
              : "Preventive Oversight Mandate"}
          </h2>
          <textarea
            rows={4}
            value={directive}
            onChange={(e) => setDirective(e.target.value)}
            className={`${inputClass} font-serif text-sm`}
          />
          <button
            type="button"
            onClick={handleSaveDirective}
            disabled={savingDirective}
            className={`inline-flex items-center gap-2 px-5 py-2.5 border text-xs font-sans font-bold uppercase tracking-[0.15em] transition ${
              mode === "human"
                ? "border-[#111111] bg-white text-[#111111] hover:bg-[#111111] hover:text-white"
                : "border-neutral-700 bg-neutral-900 text-white hover:border-[#00E5FF]"
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>
              {savingDirective
                ? "..."
                : lang === "es"
                ? "Guardar Marco Preventivo"
                : "Save Preventive Mandate"}
            </span>
          </button>
        </section>
      </div>
    </main>
  );
}
