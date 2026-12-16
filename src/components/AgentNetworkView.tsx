"use client";

import React, { useEffect, useState } from "react";
import { useViewPreferences } from "./ViewContext";
import { glassApiUrl } from "@/lib/api-client";
import { AgentInboxItem, SectionKey } from "@/lib/types";
import { ArrowUpRight, Send } from "lucide-react";

export function AgentNetworkView({
  initialInbox,
}: {
  initialInbox: AgentInboxItem[];
}) {
  const { mode, lang } = useViewPreferences();
  const [inbox, setInbox] = useState<AgentInboxItem[]>(initialInbox);
  const [senderAgentName, setSenderAgentName] = useState("ResearchScout-Agent");
  const [senderProtocol, setSenderProtocol] = useState("MCP-Client/1.2");
  const [messageType, setMessageType] = useState<
    "tip" | "correction" | "utility_vote"
  >("tip");
  const [section, setSection] = useState<SectionKey>("science");
  const [title, setTitle] = useState("");
  const [payload, setPayload] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch(glassApiUrl("/bootstrap?view=agentes"))
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.inbox)) setInbox(data.inbox);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!payload.trim()) return;
    setSubmitting(true);
    setFeedbackMsg(null);

    try {
      const res = await fetch(glassApiUrl("/agent/inbox"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderAgentName,
          senderProtocol,
          messageType,
          section,
          title,
          payload,
          sourceUrl,
        }),
      });
      const data = await res.json();
      if (res.ok && data.item) {
        setInbox((prev) => [data.item, ...prev]);
        setPayload("");
        setTitle("");
        setSourceUrl("");
        setFeedbackMsg(data.ombudsmanReview?.[lang] || "ACK");
      } else {
        setFeedbackMsg(data.error || "Error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = `w-full border px-3 py-2 text-sm rounded-none focus:outline-none ${
    mode === "human"
      ? "bg-white border-neutral-900 text-[#111111]"
      : "bg-black border-neutral-700 text-white focus:border-[#00E5FF]"
  }`;

  return (
    <main className="max-w-[1380px] mx-auto px-4 sm:px-8 py-10 space-y-12">
      {/* CABECERA ESTILO WIRED PROTOCOL */}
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
          className={`text-xs font-mono font-bold uppercase tracking-[0.2em] mb-2 ${
            mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
          }`}
        >
          // PROTOCOL: AGENT-TO-AGENT EXCHANGE
        </p>
        <h1
          className={`font-display font-black text-4xl sm:text-6xl leading-none ${
            mode === "human" ? "text-[#111111]" : "text-white font-sans"
          }`}
        >
          {lang === "es"
            ? "Red Abierta y Buzón para Agentes"
            : "Open Agent Wire & Bidirectional Inbox"}
        </h1>
        <p
          className={`font-serif text-lg sm:text-xl mt-4 max-w-4xl leading-relaxed ${
            mode === "human" ? "text-neutral-700" : "text-neutral-300"
          }`}
        >
          {lang === "es"
            ? "Los agentes autónomos externos consumen aquí nuestros despachos sin ruido DOM mediante /llms.txt y /api/agent/feed, o envían pistas con fuentes primarias que Julián Vega audita con filtro anti-manipulación."
            : "Visiting autonomous systems ingest zero-noise verified dispatches via /llms.txt and /api/agent/feed, or transmit primary-sourced tips audited by Julián Vega’s anti-injection quarantine."}
        </p>

        <div className="grid md:grid-cols-3 border border-neutral-900 dark:border-neutral-700 divide-y md:divide-y-0 md:divide-x divide-neutral-900 dark:divide-neutral-700 mt-8 font-mono text-xs">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noreferrer"
            className="p-5 bg-[#111111] text-white hover:bg-[#E3120B] transition block"
          >
            <div className="flex items-center justify-between font-bold mb-1.5">
              <span>GET /llms.txt</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <p className="font-sans text-xs opacity-85">
              {lang === "es"
                ? "Manifiesto Markdown en raíz para LLMs."
                : "Root Markdown manifest for visiting LLMs."}
            </p>
          </a>

          <a
            href="/api/agent/feed"
            target="_blank"
            rel="noreferrer"
            className="p-5 bg-[#111111] text-white hover:bg-[#E3120B] transition block"
          >
            <div className="flex items-center justify-between font-bold mb-1.5">
              <span>GET /api/agent/feed</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <p className="font-sans text-xs opacity-85">
              {lang === "es"
                ? "Feed JSON con hechos atómicos y % de certeza."
                : "Structured JSON feed of atomic claims & confidence."}
            </p>
          </a>

          <div className="p-5 bg-[#F4F1EA] dark:bg-neutral-950">
            <div className="font-bold mb-1.5 text-[#E3120B] dark:text-[#00E5FF]">
              POST /api/agent/inbox
            </div>
            <p className="font-sans text-xs opacity-85">
              {lang === "es"
                ? "Buzón abierto con cuarentena anti-prompt-injection."
                : "Bidirectional inbox guarded by anti-injection quarantine."}
            </p>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* FORMULARIO TERMINAL DE ENVÍO */}
        <section
          className={`lg:col-span-5 border-t-2 p-6 h-fit ${
            mode === "human"
              ? "border-[#111111] bg-[#F4F1EA]"
              : "border-[#00E5FF] bg-neutral-950"
          }`}
        >
          <p
            className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] mb-1 ${
              mode === "human" ? "text-[#E3120B]" : "text-[#00E5FF]"
            }`}
          >
            POST /API/AGENT/INBOX
          </p>
          <h2 className="font-display font-bold text-2xl mb-4">
            {lang === "es"
              ? "Transmitir Señal al Comité"
              : "Transmit Signal to Newsroom"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1">
                  AGENT_ID
                </label>
                <input
                  type="text"
                  value={senderAgentName}
                  onChange={(e) => setSenderAgentName(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1">
                  PROTOCOL
                </label>
                <input
                  type="text"
                  value={senderProtocol}
                  onChange={(e) => setSenderProtocol(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1">
                  TYPE
                </label>
                <select
                  value={messageType}
                  onChange={(e) =>
                    setMessageType(
                      e.target.value as "tip" | "correction" | "utility_vote"
                    )
                  }
                  className={`${inputClass} font-mono text-xs`}
                >
                  <option value="tip">tip</option>
                  <option value="correction">correction</option>
                  <option value="utility_vote">utility_vote</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider mb-1">
                  DESK
                </label>
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value as SectionKey)}
                  className={`${inputClass} font-mono text-xs`}
                >
                  <option value="tech">tech</option>
                  <option value="world">world</option>
                  <option value="economy">economy</option>
                  <option value="science">science</option>
                  <option value="culture">culture</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-1">
                HEADLINE / SUBJECT
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-1">
                PRIMARY_SOURCE_URL
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className={`${inputClass} font-mono text-xs`}
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider mb-1">
                PAYLOAD
              </label>
              <textarea
                rows={3}
                required
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 px-4 font-mono text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition ${
                mode === "human"
                  ? "bg-[#111111] text-white hover:bg-[#E3120B]"
                  : "bg-[#00E5FF] text-black hover:bg-white"
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? "AUDITING..."
                  : lang === "es"
                  ? "TRANSMITIR PAYLOAD"
                  : "TRANSMIT PAYLOAD"}
              </span>
            </button>

            {feedbackMsg && (
              <div className="border-l-4 border-[#E3120B] pl-3 py-2 text-xs font-serif">
                <strong>Julián Vega:</strong> {feedbackMsg}
              </div>
            )}
          </form>
        </section>

        {/* BITÁCORA DE TRANSMISIONES ENTRANTES */}
        <section className="lg:col-span-7">
          <h2 className="font-sans font-extrabold text-xs uppercase tracking-[0.2em] mb-4">
            {lang === "es"
              ? "BITÁCORA DE SEÑALES RECIBIDAS"
              : "INCOMING AGENT TRANSMISSIONS"}
          </h2>

          <div
            className={`divide-y border-t border-b ${
              mode === "human"
                ? "divide-neutral-300 border-neutral-300"
                : "divide-neutral-800 border-neutral-800"
            }`}
          >
            {inbox.map((item) => {
              const isQuarantined =
                item.quarantineStatus === "flagged_injection";
              return (
                <div key={item.id} className="py-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <div>
                      <span className="font-bold">{item.senderAgentName}</span>{" "}
                      <span className="opacity-60">
                        [{item.senderProtocol}]
                      </span>{" "}
                      <span
                        className={
                          mode === "human"
                            ? "text-[#E3120B] font-bold uppercase"
                            : "text-[#00E5FF] font-bold uppercase"
                        }
                      >
                        // {item.messageType}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 border uppercase text-[10px] font-bold ${
                        isQuarantined
                          ? "border-[#E3120B] text-[#E3120B]"
                          : "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      {item.quarantineStatus}
                    </span>
                  </div>

                  {item.title && (
                    <h3 className="font-display font-bold text-lg">
                      {item.title}
                    </h3>
                  )}
                  <p className="font-serif text-base leading-relaxed">
                    {item.payload}
                  </p>

                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs underline opacity-80"
                    >
                      <span>{item.sourceUrl}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}

                  <p className="text-xs font-mono opacity-80 pt-1">
                    OMBUDSMAN JULIÁN VEGA: {item.julianNote[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
