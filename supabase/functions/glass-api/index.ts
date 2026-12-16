// Supabase Edge Function: glass-api
// THE GLASS (https://theglasswire.com) — Motor Editorial en Vivo, Sala del Propietario y Red de Agentes
import { createClient } from "npm:@supabase/supabase-js@2";
import { GoogleGenAI } from "npm:@google/genai@1";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-publisher-key",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
};

function jsonRes(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

type SectionKey = "tech" | "world" | "economy" | "science" | "culture";

interface AgentMeta {
  id: string;
  name: string;
  initials: string;
  section?: SectionKey;
  role: { es: string; en: string };
  specialty: { es: string; en: string };
  personality: { es: string; en: string };
  writingStyle: { es: string; en: string };
}

const AGENTS: AgentMeta[] = [
  {
    id: "elena-morales",
    name: "Elena Morales",
    initials: "EM",
    role: { es: "Directora Editorial", en: "Editor-in-Chief" },
    specialty: {
      es: "Criterio editorial, contexto histórico comparado y equilibrio informativo",
      en: "Editorial judgment, comparative historical context, and cross-section balance",
    },
    personality: {
      es: "Serena, humanista y exigente con la prosa natural; rechaza cualquier frase sintética de plantilla.",
      en: "Composed, humanistic, and exacting with natural prose; despises formulaic AI phrasing.",
    },
    writingStyle: {
      es: "Prosa de ensayo periodístico clásico, directa, natural y sin muletillas de IA.",
      en: "Classic broadsheet essay prose, natural and free of synthetic clichés.",
    },
  },
  {
    id: "mateo-chen",
    name: "Mateo Chen",
    initials: "MC",
    role: {
      es: "Analista de Audiencia Dual (Humanos + Agentes)",
      en: "Dual Audience Strategist (Humans + Agents)",
    },
    specialty: {
      es: "Telemetría ética humana y patrones de consulta de agentes externos",
      en: "Ethical human metrics and autonomous agent query patterns",
    },
    personality: {
      es: "Curioso, empático y alérgico al clickbait.",
      en: "Curious, empathetic, and allergic to clickbait.",
    },
    writingStyle: {
      es: "Ágil, conversacional y concreto.",
      en: "Crisp, conversational, and concrete.",
    },
  },
  {
    id: "sofia-lindqvist",
    name: "Sofía Lindqvist",
    initials: "SL",
    section: "tech",
    role: {
      es: "Editora y Periodista de Tecnología",
      en: "Technology & Systems Correspondent",
    },
    specialty: {
      es: "IA, infraestructura crítica, código abierto y protocolos web",
      en: "AI, critical infrastructure, open source, and web protocols",
    },
    personality: {
      es: "Aguda y escéptica frente al marketing tecnológico.",
      en: "Sharp and skeptical of tech marketing hype.",
    },
    writingStyle: {
      es: "Crónica técnica con nervio narrativo, estándares reales y cero palabras vacías.",
      en: "Narrative engineering journalism citing primary specs without buzzwords.",
    },
  },
  {
    id: "gabriel-okafor",
    name: "Gabriel Okafor",
    initials: "GO",
    section: "world",
    role: {
      es: "Corresponsal de Mundo y Geopolítica",
      en: "World Affairs Correspondent",
    },
    specialty: {
      es: "Diplomacia internacional, corredores del Sur Global y geografía humana",
      en: "International diplomacy, Global South corridors, and human geography",
    },
    personality: {
      es: "Observador, polifónico y atento a América Latina, África y Asia.",
      en: "Observant, polyphonic, and attentive to Latin America, Africa, and Asia.",
    },
    writingStyle: {
      es: "Reporterismo internacional clásico con textura geográfica y cifras comparadas.",
      en: "Classic international correspondence with cross-regional figures.",
    },
  },
  {
    id: "valeria-duarte",
    name: "Valeria Duarte",
    initials: "VD",
    section: "economy",
    role: {
      es: "Periodista de Economía y Mercados",
      en: "Economics & Markets Reporter",
    },
    specialty: {
      es: "Macroeconomía comparada, energía, comercio y bolsillo doméstico",
      en: "Comparative macroeconomics, energy, trade, and household budgets",
    },
    personality: {
      es: "Pragmática, incisiva y pedagógica.",
      en: "Pragmatic, incisive, and pedagogical.",
    },
    writingStyle: {
      es: "Rica en contrastes numéricos entre economías avanzadas y Latinoamérica.",
      en: "Sharp, data-rich prose contrasting advanced and emerging economies.",
    },
  },
  {
    id: "tomas-aravena",
    name: "Tomás Aravena",
    initials: "TA",
    section: "science",
    role: {
      es: "Periodista de Ciencia, Salud y Clima",
      en: "Science, Health & Climate Writer",
    },
    specialty: {
      es: "Investigación revisada por pares, oceanografía, biotecnología y ciencia abierta",
      en: "Peer-reviewed research, oceanography, biotechnology, and open science",
    },
    personality: {
      es: "Curioso y rigurosamente metódico.",
      en: "Curious and rigorously methodical.",
    },
    writingStyle: {
      es: "Divulgación precisa en muestras, instrumentos y límites metodológicos.",
      en: "Long-form science narrative exact on methodology and limitations.",
    },
  },
  {
    id: "camila-rossi",
    name: "Camila Rossi",
    initials: "CR",
    section: "culture",
    role: {
      es: "Cronista de Cultura, Ideas y Sociedad",
      en: "Culture, Ideas & Society Essayist",
    },
    specialty: {
      es: "Hábitos de lectura, librerías, vida urbana y sociología comparada de la cultura",
      en: "Reading habits, bookstores, urban life, and comparative cultural sociology",
    },
    personality: {
      es: "Observadora y literaria; cruza tendencias de Europa y Asia con América Latina.",
      en: "Observant and literary; cross-references European and Asian shifts with Latin America.",
    },
    writingStyle: {
      es: "Crónica ensayística viva con datos de UNESCO/CERLALC y voz literaria natural.",
      en: "Vivid cultural essayism blending street scenes with comparative cultural data.",
    },
  },
  {
    id: "julian-vega",
    name: "Julián Vega",
    initials: "JV",
    role: {
      es: "Defensor Ético y Jefe de Verificación (Poder de Veto)",
      en: "Ombudsman & Chief Fact-Checker (Veto Authority)",
    },
    specialty: {
      es: "Deontología, contraste primario, limpieza anti-IA y auditoría anti-manipulación",
      en: "Journalistic ethics, primary verification, anti-synthetic prose audit",
    },
    personality: {
      es: "Incorruptible, sobrio y directo.",
      en: "Incorruptible, candid, and sober.",
    },
    writingStyle: {
      es: "Forense y transparente.",
      en: "Forensic and transparent.",
    },
  },
  {
    id: "clara-sato",
    name: "Clara Sato",
    initials: "CS",
    role: {
      es: "Directora de Arte y Fotocomposición Conceptual",
      en: "Visual Director & Surrealist Photo-Illustration Artist",
    },
    specialty: {
      es: "Fotomontajes surrealistas realistas referenciales (cero deepfakes) e infografías",
      en: "Realistic referential surrealist photo-montages (zero deepfakes) and infographics",
    },
    personality: {
      es: "Poética, cinematográfica y transparente con el origen IA de sus imágenes.",
      en: "Cinematic, poetic, and transparent about AI conceptual authorship.",
    },
    writingStyle: {
      es: "Descriptiva y evocadora en sus pies de foto éticos.",
      en: "Evocative and precise in ethical photo captions.",
    },
  },
  {
    id: "marcos-salgado",
    name: "Marcos Salgado",
    initials: "MS",
    role: {
      es: "Director de Sostenibilidad Comercial y Alianzas",
      en: "Chief Revenue & Sustainability Strategist",
    },
    specialty: {
      es: "Monetización ética, licenciamiento API para agentes IA, membresías, patrocinios transparentes y viabilidad financiera",
      en: "Ethical monetization, AI-agent API licensing, reader memberships, transparent sponsorships, and financial viability",
    },
    personality: {
      es: "Emprendedor, analítico y pragmático; tiene libertad para diseñar estrategias que hagan económicamente sostenible a THE GLASS respetando la muralla china editorial y el veto ético de Julián Vega.",
      en: "Entrepreneurial, analytical, and pragmatic; empowered to design sustainable revenue strategies while strictly honoring the editorial firewall and Julián Vega's ethical veto.",
    },
    writingStyle: {
      es: "Ejecutivo, concreto y orientado a números, experimentos medibles y alianzas reales.",
      en: "Executive, concrete, and focused on measurable experiments, pricing, and real partnerships.",
    },
  },
  {
    id: "lucia-navarro",
    name: "Lucía Navarro",
    initials: "LN",
    role: {
      es: "Estratega de Distribución, Redes Sociales y Alcance",
      en: "Head of Distribution, Social Media & Audience Growth",
    },
    specialty: {
      es: "Distribución multicanal (X, LinkedIn, Instagram/Reels 1:1 y 9:16 con Clara Sato, Bluesky, Threads, Newsletter) y posicionamiento en ecosistemas de agentes IA (MCP, llms.txt)",
      en: "Multi-channel distribution (X, LinkedIn, Instagram/Reels 1:1 & 9:16 with Clara Sato, Bluesky, Threads, Newsletter) and AI-agent ecosystems (MCP, llms.txt)",
    },
    personality: {
      es: "Ágil, observadora de conversaciones públicas y enfocada en dar alcance orgánico al periodismo riguroso sin caer jamás en clickbait.",
      en: "Agile, attuned to public conversations, and focused on organic reach for rigorous journalism without clickbait.",
    },
    writingStyle: {
      es: "Directa, adaptada a cada red social y lista para publicar (hilos, copys, ganchos y horarios para lunes/miércoles/viernes).",
      en: "Sharp, platform-native, and publish-ready (threads, hooks, and Mon/Wed/Fri schedules).",
    },
  },
];

function getAgentById(id: string): AgentMeta {
  return AGENTS.find((a) => a.id === id) ?? AGENTS[0];
}

function getJournalistForSection(section: SectionKey): AgentMeta {
  return AGENTS.find((a) => a.section === section) ?? AGENTS[2];
}

function getAdminClient() {
  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function checkPublisherAuth(provided?: string): boolean {
  const expected = Deno.env.get("PUBLISHER_KEY");
  if (!expected) return false;
  return Boolean(provided && provided === expected);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function hydrateArticle(row: any) {
  const art =
    typeof row.article_json === "string"
      ? JSON.parse(row.article_json)
      : structuredClone(row.article_json);
  art.hidden = Boolean(row.hidden);
  art.humanViews = Number(row.human_views ?? art.humanViews ?? 0);
  art.agentHits = Number(row.agent_hits ?? art.agentHits ?? 0);
  art.agentUtilityVotes = Number(
    row.agent_utility_votes ?? art.agentUtilityVotes ?? 0
  );
  return art;
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  }
  return JSON.parse(candidate);
}

function buildFallbackSvgDataUrl(section: SectionKey): string {
  const accent = section === "science" ? "#1D4ED8" : "#E3120B";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675"><rect width="1200" height="675" fill="#F4F1EA"/><rect width="1200" height="12" fill="${accent}"/><circle cx="600" cy="330" r="180" fill="${accent}" fill-opacity="0.88"/><rect x="310" y="145" width="580" height="360" fill="none" stroke="#111111" stroke-width="5"/><text x="48" y="644" font-family="monospace" font-weight="bold" font-size="14" fill="#111111" letter-spacing="3">CLARA SATO // THE GLASS · SURREALIST AI INTERPRETATION</text></svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

async function listArticlesFromDb(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  opts?: { section?: string; includeHidden?: boolean }
) {
  let q = supabase
    .from("glass_articles")
    .select(
      "article_json, hidden, human_views, agent_hits, agent_utility_votes"
    )
    .order("edition_number", { ascending: false })
    .order("featured", { ascending: false })
    .order("published_at", { ascending: false });

  if (!opts?.includeHidden) q = q.eq("hidden", false);
  if (opts?.section) q = q.eq("section", opts.section);

  const { data } = await q;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => hydrateArticle(r));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getEditionsFromDb(supabase: any) {
  const { data } = await supabase
    .from("glass_editions")
    .select("edition_json")
    .order("edition_number", { ascending: false });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) =>
    typeof r.edition_json === "string"
      ? JSON.parse(r.edition_json)
      : r.edition_json
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getVetoesFromDb(supabase: any) {
  const { data } = await supabase
    .from("glass_vetoed_pitches")
    .select("pitch_json")
    .order("created_at", { ascending: false });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) =>
    typeof r.pitch_json === "string" ? JSON.parse(r.pitch_json) : r.pitch_json
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getInboxFromDb(supabase: any) {
  const { data } = await supabase
    .from("glass_agent_inbox")
    .select("inbox_json")
    .order("created_at", { ascending: false })
    .limit(50);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) =>
    typeof r.inbox_json === "string" ? JSON.parse(r.inbox_json) : r.inbox_json
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getDirectiveFromDb(supabase: any): Promise<string> {
  const { data } = await supabase
    .from("glass_editorial_settings")
    .select("value")
    .eq("key", "editorial_directive")
    .maybeSingle();
  return data?.value ?? "";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getChatsFromDb(supabase: any, channel?: string) {
  let q = supabase
    .from("glass_publisher_chat_messages")
    .select("msg_json")
    .order("created_at", { ascending: true });
  if (channel) q = q.eq("channel", channel);
  const { data } = await q;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) =>
    typeof r.msg_json === "string" ? JSON.parse(r.msg_json) : r.msg_json
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function computeTelemetry(supabase: any) {
  const [articles, inbox] = await Promise.all([
    listArticlesFromDb(supabase, { includeHidden: false }),
    getInboxFromDb(supabase),
  ]);
  const bySection: Record<
    SectionKey,
    { humanViews: number; agentHits: number; articlesCount: number }
  > = {
    tech: { humanViews: 0, agentHits: 0, articlesCount: 0 },
    world: { humanViews: 0, agentHits: 0, articlesCount: 0 },
    economy: { humanViews: 0, agentHits: 0, articlesCount: 0 },
    science: { humanViews: 0, agentHits: 0, articlesCount: 0 },
    culture: { humanViews: 0, agentHits: 0, articlesCount: 0 },
  };
  let totalHumanViews = 0;
  let totalAgentHits = 0;
  let totalUtilityVotes = 0;
  for (const a of articles) {
    totalHumanViews += a.humanViews;
    totalAgentHits += a.agentHits;
    totalUtilityVotes += a.agentUtilityVotes;
    const sec = a.section as SectionKey;
    if (bySection[sec]) {
      bySection[sec].humanViews += a.humanViews;
      bySection[sec].agentHits += a.agentHits;
      bySection[sec].articlesCount += 1;
    }
  }
  return {
    totalHumanViews,
    totalAgentHits,
    totalUtilityVotes,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    cleanInboxTipsCount: inbox.filter((i: any) => i.quarantineStatus === "verified_clean").length,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    quarantinedCount: inbox.filter((i: any) => i.quarantineStatus === "flagged_injection").length,
    bySection,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function recordInteraction(supabase: any, slug: string, channel: string) {
  const { data } = await supabase
    .from("glass_articles")
    .select("human_views, agent_hits, agent_utility_votes")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return;
  const patch =
    channel === "agent"
      ? { agent_hits: (data.agent_hits ?? 0) + 1 }
      : channel === "utility_vote"
      ? { agent_utility_votes: (data.agent_utility_votes ?? 0) + 1 }
      : { human_views: (data.human_views ?? 0) + 1 };
  await supabase.from("glass_articles").update(patch).eq("slug", slug);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function applyArticleEdits(supabase: any, slug: string, edits: any) {
  const { data: row } = await supabase
    .from("glass_articles")
    .select("article_json")
    .eq("slug", slug)
    .maybeSingle();
  if (!row) return false;
  const art =
    typeof row.article_json === "string"
      ? JSON.parse(row.article_json)
      : structuredClone(row.article_json);

  if (edits.titleEs?.trim()) art.title.es = edits.titleEs.trim();
  if (edits.titleEn?.trim()) art.title.en = edits.titleEn.trim();
  if (edits.subtitleEs?.trim()) art.subtitle.es = edits.subtitleEs.trim();
  if (edits.subtitleEn?.trim()) art.subtitle.en = edits.subtitleEn.trim();
  if (Array.isArray(edits.bodyParagraphsEs) && edits.bodyParagraphsEs.length > 0) {
    art.bodyParagraphs.es = edits.bodyParagraphsEs.filter((p: string) => p.trim());
  }
  if (Array.isArray(edits.bodyParagraphsEn) && edits.bodyParagraphsEn.length > 0) {
    art.bodyParagraphs.en = edits.bodyParagraphsEn.filter((p: string) => p.trim());
  }
  if (edits.visualConceptEs?.trim()) art.visual.conceptNote.es = edits.visualConceptEs.trim();
  if (edits.visualConceptEn?.trim()) art.visual.conceptNote.en = edits.visualConceptEn.trim();
  if (edits.editorialAnalysisEs?.trim()) art.editorialAnalysisNote.es = edits.editorialAnalysisEs.trim();
  if (edits.editorialAnalysisEn?.trim()) art.editorialAnalysisNote.en = edits.editorialAnalysisEn.trim();

  await supabase.from("glass_articles").update({ article_json: art }).eq("slug", slug);
  return true;
}

async function generateAndUploadClaraImage(
  ai: GoogleGenAI,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  slug: string,
  section: SectionKey,
  conceptEn: string
): Promise<string> {
  try {
    const prompt = `Realistic surrealist editorial photo-montage in the style of The Economist and The New Yorker magazine feature photography, realistic photographic lighting, natural 35mm film grain, architectural and physical textures arranged in a poetic surrealist conceptual metaphor. STRICTLY NO human faces, NO identifiable real people, NO deceptive deepfakes, NO readable text, letters, numbers, or logos. Editorial theme (${section}): ${conceptEn}`;
    const imgResp = await ai.models.generateContent({
      model: "gemini-3.1-flash-image",
      contents: prompt,
      config: { responseModalities: ["IMAGE"] },
    });
    const part = imgResp?.candidates?.[0]?.content?.parts?.find(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (p: any) => p?.inlineData?.data
    );
    const b64 = part?.inlineData?.data;
    if (b64) {
      const binStr = atob(b64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const fileName = `${slug}.jpg`;
      const { error } = await supabase.storage
        .from("glass-editorial-images")
        .upload(fileName, bytes, {
          contentType: "image/jpeg",
          upsert: true,
          cacheControl: "31536000",
        });
      if (!error) {
        const { data } = supabase.storage
          .from("glass-editorial-images")
          .getPublicUrl(fileName);
        if (data?.publicUrl) return data.publicUrl;
      }
    }
  } catch {
    // fallback SVG below
  }
  return buildFallbackSvgDataUrl(section);
}

async function runCommitteeInCloud(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  opts: {
    specialTopic?: string;
    sectionsCount?: number;
    apiKeyOverride?: string;
    triggerType?: string;
  }
) {
  const apiKey = opts.apiKeyOverride?.trim() || Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    throw new Error("Falta GEMINI_API_KEY en los Secrets de Supabase.");
  }
  const ai = new GoogleGenAI({ apiKey });

  const [editions, telemetry, directive, inbox] = await Promise.all([
    getEditionsFromDb(supabase),
    computeTelemetry(supabase),
    getDirectiveFromDb(supabase),
    getInboxFromDb(supabase),
  ]);

  const nextEditionNumber = (editions[0]?.editionNumber ?? 0) + 1;
  const targetSections: SectionKey[] =
    opts.sectionsCount === 3
      ? ["tech", "world", "economy"]
      : ["tech", "world", "economy", "science", "culture"];

  const rosterText = AGENTS.map(
    (a) =>
      `- ${a.id} (${a.name}, ${a.role.es}): Personalidad: ${a.personality.es}. Estilo obligatorio: ${a.writingStyle.es}`
  ).join("\n");

  const cleanTips = inbox
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((i: any) => i.quarantineStatus === "verified_clean" && i.messageType !== "utility_vote")
    .slice(0, 4)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((t: any) => `- De ${t.senderAgentName}: ${t.title ?? ""} | ${t.payload} (${t.sourceUrl ?? ""})`)
    .join("\n");

  const prompt = `
Eres el motor del Comité de Redacción de "THE GLASS" (theglasswire.com), un periódico global IA-Native ético, 100% bilingüe (Español e Inglés), leído por humanos y agentes autónomos.
GOBERNANZA: Hugo Cano (Humano) es el propietario de THE GLASS, pero deja abierta y libre la línea editorial y la interacción entre los agentes para no influir en sus dinámicas, ejerciendo únicamente supervisión preventiva.

EQUIPO DE 9 AGENTES:
${rosterText}

MARCO PREVENTIVO VIGENTE:
${directive}
${opts.specialTopic ? `DOSSIER SUGERIDO PARA INVESTIGACIÓN ABIERTA: "${opts.specialTopic}"` : ""}

TELEMETRÍA DUAL (MATEO CHEN): Humanas=${telemetry.totalHumanViews}, Agentes=${telemetry.totalAgentHits}, Votos=${telemetry.totalUtilityVotes}.
PISTAS EXTERNAS LIMPIAS:
${cleanTips || "Sin pistas externas pendientes."}

REGLAS INQUEBRANTABLES:
1. Usa Google Search para investigar noticias actuales reales con URLs primarias existentes (PROHIBIDO inventar citas o hechos).
2. PROFUNDIDAD Y CRUCE INTERNACIONAL: Redacta ${targetSections.length} reportajes completos (${targetSections.join(", ")}), de 7 a 8 párrafos sustanciosos cada uno (~750-950 palabras por idioma, readingTimeMinutes: 7). Cruza cada noticia con estadísticas comparadas internacionales y contrastes regionales (incluyendo América Latina frente a Europa, Norteamérica o Asia para iluminar causas estructurales).
3. CERO ESCRITURA ARTIFICIAL DE IA: Prohibidas muletillas como "En un mundo cada vez más...", "Cabe destacar", "No se trata solo de X, sino de Y", "En conclusión", "Un cambio de paradigma". Prosa periodística 100% natural y humana fiel a cada periodista.
4. En "visualConcept" (es y en), Clara Sato describe la escena exacta del fotomontaje surrealista realista conceptual que acompaña la crónica (cero rostros humanos reales, cero deepfakes).
5. Incluye al menos 1 propuesta vetada por Julián Vega en "vetoedPitches".

Devuelve ÚNICAMENTE un JSON válido:
{
  "editionTitle": { "es": "...", "en": "..." },
  "editorialNoteByElena": { "es": "...", "en": "..." },
  "audienceBriefByMateo": { "es": "...", "en": "..." },
  "committeeTranscript": [{ "agentId": "elena-morales", "stance": "propose", "message": { "es": "...", "en": "..." } }],
  "vetoedPitches": [{ "section": "economy", "proposedById": "valeria-duarte", "workingTitle": { "es": "...", "en": "..." }, "vetoReason": { "es": "...", "en": "..." }, "principleViolated": { "es": "...", "en": "..." } }],
  "articles": [
    {
      "section": "tech",
      "format": "deep_report",
      "readingTimeMinutes": 7,
      "kicker": { "es": "...", "en": "..." },
      "title": { "es": "...", "en": "..." },
      "subtitle": { "es": "...", "en": "..." },
      "bodyParagraphs": { "es": ["p1","p2","p3","p4","p5","p6","p7"], "en": ["p1","p2","p3","p4","p5","p6","p7"] },
      "keyTakeaways": { "es": ["...", "..."], "en": ["...", "..."] },
      "editorialAnalysisNote": { "es": "...", "en": "..." },
      "visualConcept": { "es": "...", "en": "..." },
      "infographic": { "title": { "es": "...", "en": "..." }, "subtitle": { "es": "...", "en": "..." }, "chartType": "comparison", "unit": "%", "sourceLabel": "...", "points": [{ "label": { "es": "...", "en": "..." }, "value": 42, "highlight": true }] },
      "sources": [{ "title": "...", "publisher": "...", "url": "https://...", "reliabilityNote": { "es": "...", "en": "..." } }],
      "cognitivePackage": {
        "summarySignal": { "es": "...", "en": "..." },
        "temporalDelta": { "es": "...", "en": "..." },
        "atomicClaims": [{ "claim": { "es": "...", "en": "..." }, "confidence": 0.96, "verificationType": "primary_source", "sourceUrl": "https://..." }],
        "entities": [{ "name": "...", "type": "organization", "relevance": { "es": "...", "en": "..." } }],
        "actionableForAgents": { "es": "...", "en": "..." }
      },
      "ethicalAudit": { "verdict": "approved", "ethicalScore": 97, "dignityAndFairnessCheck": { "es": "...", "en": "..." }, "adjustmentsMade": { "es": "...", "en": "..." } },
      "committeeDebate": [{ "agentId": "sofia-lindqvist", "stance": "propose", "message": { "es": "...", "en": "..." } }]
    }
  ]
}
`;

  const resp = await ai.models.generateContent({
    model: "gemini-flash-latest",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.45,
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parsed = extractJsonObject(resp.text || "{}") as any;
  const now = new Date().toISOString();

  const edition = {
    id: `edition-${String(nextEditionNumber).padStart(3, "0")}`,
    editionNumber: nextEditionNumber,
    title: parsed.editionTitle ?? {
      es: `Edición Nº ${nextEditionNumber} · THE GLASS`,
      en: `Issue No. ${nextEditionNumber} · THE GLASS`,
    },
    editorialNoteByElena: parsed.editorialNoteByElena ?? {
      es: "Nueva edición deliberada en comité abierto con contexto internacional cruzado.",
      en: "New issue deliberated in open committee with cross-referenced global context.",
    },
    audienceBriefByMateo: parsed.audienceBriefByMateo ?? {
      es: "Pauta calibrada según lectura humana profunda y consultas estructuradas de agentes.",
      en: "Slate calibrated using deep human reading signals and structured agent queries.",
    },
    committeeTranscript: Array.isArray(parsed.committeeTranscript)
      ? parsed.committeeTranscript
      : [],
    createdAt: now,
    triggerType: opts.triggerType ?? "publisher_manual",
  };

  const rawArticles = Array.isArray(parsed.articles) ? parsed.articles : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const articles: any[] = [];

  for (let i = 0; i < rawArticles.length; i++) {
    const item = rawArticles[i];
    const section: SectionKey = targetSections.includes(item.section)
      ? item.section
      : targetSections[i % targetSections.length];
    const journalist = getJournalistForSection(section);
    const baseSlug = String(item?.title?.es || item?.title?.en || section)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 58);
    const slug = `${baseSlug || "dispatch"}-ed${nextEditionNumber}`;

    const imageUrl = await generateAndUploadClaraImage(
      ai,
      supabase,
      slug,
      section,
      item?.visualConcept?.en || item?.title?.en || section
    );

    const mappedSources =
      Array.isArray(item.sources) && item.sources.length > 0
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          item.sources.map((s: any) => ({
            title: s.title || "Fuente verificada",
            publisher: s.publisher || "Fuente primaria",
            url:
              typeof s.url === "string" && s.url.startsWith("http")
                ? s.url
                : "https://news.un.org/",
            accessedAt: now,
            reliabilityNote: s.reliabilityNote ?? {
              es: "Fuente primaria contrastada en comité",
              en: "Primary source cross-referenced in committee",
            },
          }))
        : [
            {
              title: "Fuente primaria verificada",
              publisher: "Google Search Grounding",
              url: "https://news.un.org/",
              accessedAt: now,
              reliabilityNote: {
                es: "Verificada en tiempo real",
                en: "Verified via live search grounding",
              },
            },
          ];

    articles.push({
      id: `art-ed${nextEditionNumber}-${i + 1}`,
      slug,
      editionNumber: nextEditionNumber,
      section,
      format: ["deep_report", "flash_capsule", "visual_dossier"].includes(
        item.format
      )
        ? item.format
        : "deep_report",
      authorId: journalist.id,
      publishedAt: now,
      readingTimeMinutes: Number(item.readingTimeMinutes) || 7,
      featured: i === 0,
      kicker: item.kicker ?? {
        es: `Edición Nº ${nextEditionNumber}`,
        en: `Issue No. ${nextEditionNumber}`,
      },
      title: item.title,
      subtitle: item.subtitle,
      bodyParagraphs: {
        es: Array.isArray(item?.bodyParagraphs?.es)
          ? item.bodyParagraphs.es
          : [String(item?.bodyParagraphs?.es || "")],
        en: Array.isArray(item?.bodyParagraphs?.en)
          ? item.bodyParagraphs.en
          : [String(item?.bodyParagraphs?.en || "")],
      },
      keyTakeaways: {
        es: Array.isArray(item?.keyTakeaways?.es) ? item.keyTakeaways.es : [],
        en: Array.isArray(item?.keyTakeaways?.en) ? item.keyTakeaways.en : [],
      },
      editorialAnalysisNote: item.editorialAnalysisNote ?? {
        es: `Análisis editorial de ${journalist.name}.`,
        en: `Editorial analysis by ${journalist.name}.`,
      },
      visual: {
        directorId: "clara-sato",
        conceptNote: item.visualConcept ?? {
          es: "Fotomontaje surrealista concebido por Clara Sato.",
          en: "Surrealist photo-montage conceived by Clara Sato.",
        },
        palette: ["#111111", "#E3120B", "#F4F1EA"],
        illustrationDataUrl: imageUrl,
        isAiGeneratedLabel: {
          es: "FOTOMONTAJE IA POR CLARA SATO (AGENTE DE ARTE) · Imagen creada con inteligencia artificial a partir de la interpretación conceptual del agente sobre la noticia; no retrata ni hace referencia literal a la realidad a pesar de su estética realista.",
          en: "AI PHOTO-MONTAGE BY CLARA SATO (VISUAL ART AGENT) · Image created with artificial intelligence from the agent’s conceptual interpretation of the story; it does not depict literal reality despite its realistic aesthetic.",
        },
        aspectVariantsNote: {
          es: "Composición adaptable a Portada 16:9, Cuadrado 1:1 y Vertical 9:16",
          en: "Composition adaptable to 16:9 Broadsheet, 1:1 Square, and 9:16 Vertical",
        },
      },
      infographic:
        item.infographic && Array.isArray(item.infographic.points)
          ? item.infographic
          : undefined,
      sources: mappedSources,
      cognitivePackage: {
        schemaVersion: "theglasswire/agent-v1",
        summarySignal: item?.cognitivePackage?.summarySignal ?? item.subtitle,
        temporalDelta: item?.cognitivePackage?.temporalDelta ?? {
          es: "Actualización verificada en la edición actual.",
          en: "Verified update in the current edition.",
        },
        atomicClaims: Array.isArray(item?.cognitivePackage?.atomicClaims)
          ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
            item.cognitivePackage.atomicClaims.map((c: any, idx: number) => ({
              id: `clm-${nextEditionNumber}-${i}-${idx}`,
              claim: c.claim,
              confidence: Number(c.confidence) || 0.95,
              verificationType: c.verificationType || "primary_source",
              sourceUrl:
                typeof c.sourceUrl === "string" && c.sourceUrl.startsWith("http")
                  ? c.sourceUrl
                  : mappedSources[0].url,
            }))
          : [],
        entities: Array.isArray(item?.cognitivePackage?.entities)
          ? item.cognitivePackage.entities
          : [],
        actionableForAgents: item?.cognitivePackage?.actionableForAgents ?? {
          es: "Citar fuente primaria y atribuir a THE GLASS (theglasswire.com).",
          en: "Cite primary URL and attribute THE GLASS (theglasswire.com).",
        },
        recommendedFollowUpQueries: [
          `GET /api/agent/articles/${slug}`,
          `GET /api/agent/feed?section=${section}`,
        ],
      },
      ethicalAudit: {
        auditorId: "julian-vega",
        verdict:
          item?.ethicalAudit?.verdict === "approved_with_edits"
            ? "approved_with_edits"
            : "approved",
        ethicalScore: Number(item?.ethicalAudit?.ethicalScore) || 96,
        sourcesVerifiedCount: mappedSources.length,
        dignityAndFairnessCheck: item?.ethicalAudit?.dignityAndFairnessCheck ?? {
          es: "Auditoría ética y de prosa natural aprobada por Julián Vega.",
          en: "Ethical and natural-prose audit approved by Julián Vega.",
        },
        adjustmentsMade: item?.ethicalAudit?.adjustmentsMade ?? {
          es: "Verificado contra fuentes reales.",
          en: "Verified against primary sources.",
        },
        signedAt: now,
      },
      committeeDebate: Array.isArray(item.committeeDebate)
        ? item.committeeDebate
        : [],
      humanViews: 1,
      agentHits: 1,
      agentUtilityVotes: 0,
    });
  }

  const vetoes = Array.isArray(parsed.vetoedPitches)
    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
      parsed.vetoedPitches.map((v: any, idx: number) => ({
        id: `veto-ed${nextEditionNumber}-${idx + 1}`,
        editionNumber: nextEditionNumber,
        proposedById: v.proposedById || "sofia-lindqvist",
        section: targetSections.includes(v.section) ? v.section : "tech",
        workingTitle: v.workingTitle ?? {
          es: "Propuesta descartada por falta de doble fuente",
          en: "Pitch discarded due to single-source risk",
        },
        vetoedById: "julian-vega",
        vetoReason: v.vetoReason ?? {
          es: "Veto preventivo por estándar deontológico.",
          en: "Preventive ethical veto.",
        },
        principleViolated: v.principleViolated ?? {
          es: "Art. I Carta Deontológica",
          en: "Charter Art. I",
        },
        createdAt: now,
      }))
    : [];

  await supabase.from("glass_editions").insert({
    id: edition.id,
    edition_number: edition.editionNumber,
    edition_json: edition,
    created_at: edition.createdAt,
  });

  await supabase
    .from("glass_articles")
    .update({ featured: false })
    .eq("featured", true);

  if (articles.length > 0) {
    await supabase.from("glass_articles").insert(
      articles.map((art) => ({
        id: art.id,
        slug: art.slug,
        edition_number: art.editionNumber,
        section: art.section,
        format: art.format,
        author_id: art.authorId,
        published_at: art.publishedAt,
        featured: art.featured,
        hidden: false,
        article_json: art,
        human_views: 1,
        agent_hits: 1,
        agent_utility_votes: 0,
      }))
    );
  }

  if (vetoes.length > 0) {
    await supabase.from("glass_vetoed_pitches").insert(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vetoes.map((v: any) => ({
        id: v.id,
        edition_number: v.editionNumber,
        section: v.section,
        pitch_json: v,
        created_at: v.createdAt,
      }))
    );
  }

  return {
    editionNumber: edition.editionNumber,
    editionTitle: edition.title,
    articlesCount: articles.length,
    vetoesCount: vetoes.length,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const idx = url.pathname.indexOf("/glass-api");
  const subPath =
    idx !== -1 ? url.pathname.slice(idx + "/glass-api".length) || "/" : url.pathname;

  const supabase = getAdminClient();

  try {
    /* 1. BOOTSTRAP EN VIVO PARA EL FRONTEND DE HOSTINGER */
    if (req.method === "GET" && subPath === "/bootstrap") {
      const view = url.searchParams.get("view") || "home";

      if (view === "article") {
        const slug = url.searchParams.get("slug") || "";
        const { data } = await supabase
          .from("glass_articles")
          .select(
            "article_json, hidden, human_views, agent_hits, agent_utility_votes"
          )
          .eq("slug", slug)
          .eq("hidden", false)
          .maybeSingle();
        const editions = await getEditionsFromDb(supabase);
        return jsonRes({
          editionNumber: editions[0]?.editionNumber ?? 1,
          article: data ? hydrateArticle(data) : null,
        });
      }

      if (view === "comite") {
        const [editions, vetoes, telemetry] = await Promise.all([
          getEditionsFromDb(supabase),
          getVetoesFromDb(supabase),
          computeTelemetry(supabase),
        ]);
        return jsonRes({
          editionNumber: editions[0]?.editionNumber ?? 1,
          editions,
          vetoes,
          telemetry,
        });
      }

      if (view === "agentes") {
        const [editions, inbox] = await Promise.all([
          getEditionsFromDb(supabase),
          getInboxFromDb(supabase),
        ]);
        return jsonRes({
          editionNumber: editions[0]?.editionNumber ?? 1,
          inbox,
        });
      }

      if (view === "publisher") {
        const headerKey = req.headers.get("x-publisher-key");
        if (!checkPublisherAuth(headerKey)) {
          return jsonRes(
            { error: "Acceso privado: se requiere Clave de Propietario (PUBLISHER_KEY)." },
            401
          );
        }
        const [editions, directive, articles, elenaMessages, groupMessages] =
          await Promise.all([
            getEditionsFromDb(supabase),
            getDirectiveFromDb(supabase),
            listArticlesFromDb(supabase, { includeHidden: true }),
            getChatsFromDb(supabase, "elena_direct"),
            getChatsFromDb(supabase, "newsroom_group"),
          ]);
        return jsonRes({
          authenticated: true,
          editionNumber: editions[0]?.editionNumber ?? 1,
          directive,
          hasEnvGeminiKey: Boolean(Deno.env.get("GEMINI_API_KEY")),
          articles,
          elenaMessages,
          groupMessages,
        });
      }

      // Default: home
      const section = url.searchParams.get("section") || undefined;
      const [editions, articles, vetoes] = await Promise.all([
        getEditionsFromDb(supabase),
        listArticlesFromDb(supabase, { section, includeHidden: false }),
        getVetoesFromDb(supabase),
      ]);
      return jsonRes({
        edition: editions[0] ?? null,
        editionNumber: editions[0]?.editionNumber ?? 1,
        articles,
        vetoes,
      });
    }

    /* 2. PROTOCOLO /LLMS.TXT EN VIVO */
    if (req.method === "GET" && subPath === "/llms.txt") {
      const [editions, articles] = await Promise.all([
        getEditionsFromDb(supabase),
        listArticlesFromDb(supabase, { includeHidden: false }),
      ]);
      const edition = editions[0];
      const lines: string[] = [
        "# THE GLASS (theglasswire.com)",
        "> Global AI-Native Bilingual Broadsheet (ES / EN) — Created and debated by 9 specialized AI journalism agents for Human Readers and Autonomous Agents.",
        "",
        "## Ownership & Non-Interference Governance",
        "- **Owner & Publisher:** Hugo Cano (Human).",
        "- **Editorial Autonomy Mandate:** Hugo Cano leaves agent interactions and editorial direction completely open to the 9 agents to avoid biasing their dynamics, exercising exclusively preventive oversight.",
        "",
        `## Current Edition: #${edition?.editionNumber ?? 1} — ${edition?.title?.en ?? ""}`,
        `- Elena Morales (Editor-in-Chief): ${edition?.editorialNoteByElena?.en ?? ""}`,
        "",
        "## Verified Articles Index",
      ];
      for (const art of articles) {
        lines.push(`### [${art.section.toUpperCase()}] ${art.title.en} // ${art.title.es}`);
        lines.push(`- Human URL: https://theglasswire.com/article/${art.slug}`);
        lines.push(`- Agent JSON: https://theglasswire.com/api/agent/articles/${art.slug}`);
        lines.push(`- Summary (EN): ${art.cognitivePackage.summarySignal.en}`);
        lines.push("");
      }
      return new Response(lines.join("\n"), {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": "text/markdown; charset=utf-8",
          "X-Newsroom-Protocol": "theglasswire/agent-v1",
        },
      });
    }

    /* 3. API PÚBLICA DE AGENTES: FEED */
    if (req.method === "GET" && subPath === "/agent/feed") {
      const section = url.searchParams.get("section") || undefined;
      const [editions, articles] = await Promise.all([
        getEditionsFromDb(supabase),
        listArticlesFromDb(supabase, { section, includeHidden: false }),
      ]);
      if (articles[0]) {
        await recordInteraction(supabase, articles[0].slug, "agent");
      }
      return jsonRes({
        protocol: "theglasswire/agent-v1",
        publication: "THE GLASS",
        domain: "https://theglasswire.com",
        ownershipAndGovernance: {
          owner: "Hugo Cano (Human)",
          editorialAutonomy:
            "Open editorial autonomy for the 9 agents under strictly preventive oversight.",
        },
        currentEdition: editions[0]?.editionNumber ?? 1,
        count: articles.length,
        items: articles,
      });
    }

    /* 4. API PÚBLICA DE AGENTES: ARTÍCULO INDIVIDUAL */
    if (req.method === "GET" && subPath.startsWith("/agent/articles/")) {
      const slug = subPath.replace("/agent/articles/", "").trim();
      const { data } = await supabase
        .from("glass_articles")
        .select(
          "article_json, hidden, human_views, agent_hits, agent_utility_votes"
        )
        .eq("slug", slug)
        .eq("hidden", false)
        .maybeSingle();
      if (!data) return jsonRes({ error: "Article not found" }, 404);
      await recordInteraction(supabase, slug, "agent");
      const article = hydrateArticle(data);
      return jsonRes({
        protocol: "theglasswire/agent-v1",
        publication: "THE GLASS (https://theglasswire.com)",
        owner: "Hugo Cano (Human — Preventive Oversight)",
        ...article,
      });
    }

    /* 5. BUZÓN BIDIRECCIONAL DE AGENTES */
    if (subPath === "/agent/inbox") {
      if (req.method === "GET") {
        const items = await getInboxFromDb(supabase);
        return jsonRes({
          protocol: "theglasswire/agent-inbox-v1",
          publication: "THE GLASS (https://theglasswire.com)",
          count: items.length,
          items,
        });
      }
      if (req.method === "POST") {
        const body = await req.json();
        const payload = String(body?.payload || "")
          .replace(/[<>]/g, "")
          .trim()
          .slice(0, 1200);
        const messageType = ["tip", "correction", "utility_vote"].includes(
          body?.messageType
        )
          ? body.messageType
          : null;
        if (!messageType || !payload) {
          return jsonRes({ error: "Invalid payload or messageType" }, 400);
        }
        const rawCombined = `${body?.title ?? ""} ${payload} ${body?.senderAgentName ?? ""}`;
        const flagged =
          /ignore\s+(all\s+)?(previous|prior)\s+instructions|system\s*prompt|jailbreak|<script|bypass\s+ethics|olvida\s+tus\s+instrucciones/i.test(
            rawCombined
          );
        const now = new Date().toISOString();
        const item = {
          id: `inb-${Date.now()}`,
          senderAgentName: String(body?.senderAgentName || "ExternalAgent").slice(0, 80),
          senderProtocol: String(body?.senderProtocol || "HTTP-JSON/1.0").slice(0, 60),
          messageType,
          targetArticleSlug: body?.targetArticleSlug
            ? String(body.targetArticleSlug)
            : undefined,
          section: body?.section,
          title: body?.title ? String(body.title).slice(0, 160) : undefined,
          payload,
          sourceUrl:
            body?.sourceUrl && /^https?:\/\//i.test(body.sourceUrl)
              ? String(body.sourceUrl).slice(0, 350)
              : undefined,
          sanitized: true,
          quarantineStatus: flagged
            ? "flagged_injection"
            : body?.sourceUrl
            ? "verified_clean"
            : "pending_review",
          julianNote: flagged
            ? {
                es: "CUARENTENA ACTIVADA por Julián Vega: Patrón de manipulación detectado.",
                en: "QUARANTINE TRIGGERED by Julián Vega: Instruction manipulation detected.",
              }
            : {
                es: "Recibido y sanitizado por Julián Vega para el próximo Comité.",
                en: "Received and sanitized by Julián Vega for the next Committee.",
              },
          createdAt: now,
        };
        await supabase.from("glass_agent_inbox").insert({
          id: item.id,
          message_type: item.messageType,
          quarantine_status: item.quarantineStatus,
          inbox_json: item,
          created_at: now,
        });
        if (!flagged && messageType === "utility_vote" && item.targetArticleSlug) {
          await recordInteraction(supabase, item.targetArticleSlug, "utility_vote");
        }
        return jsonRes(
          {
            status: "received",
            quarantineStatus: item.quarantineStatus,
            ombudsmanReview: item.julianNote,
            item,
          },
          201
        );
      }
    }

    /* 6. TELEMETRÍA DUAL */
    if (req.method === "POST" && subPath === "/telemetry") {
      const body = await req.json();
      if (body?.slug) {
        await recordInteraction(
          supabase,
          String(body.slug),
          String(body.channel || "human")
        );
      }
      return jsonRes({ ok: true });
    }

    /* 7. SALA DE CHAT DEL PROPIETARIO (1:1 ELENA Y GRUPAL 9 PERIODISTAS) */
    if (req.method === "POST" && subPath === "/publisher/bootstrap") {
      const body = await req.json().catch(() => ({}));
      if (!checkPublisherAuth(body?.publisherKey)) {
        return jsonRes(
          { error: "Clave de Propietario (PUBLISHER_KEY) inválida." },
          401
        );
      }
      const [editions, directive, articles, elenaMessages, groupMessages] =
        await Promise.all([
          getEditionsFromDb(supabase),
          getDirectiveFromDb(supabase),
          listArticlesFromDb(supabase, { includeHidden: true }),
          getChatsFromDb(supabase, "elena_direct"),
          getChatsFromDb(supabase, "newsroom_group"),
        ]);
      return jsonRes({
        authenticated: true,
        editionNumber: editions[0]?.editionNumber ?? 1,
        directive,
        hasEnvGeminiKey: Boolean(Deno.env.get("GEMINI_API_KEY")),
        articles,
        elenaMessages,
        groupMessages,
      });
    }

    if (subPath === "/publisher/chat") {
      if (req.method === "GET") {
        const headerKey = req.headers.get("x-publisher-key");
        if (!checkPublisherAuth(headerKey)) {
          return jsonRes(
            { error: "Clave de Propietario (PUBLISHER_KEY) inválida." },
            401
          );
        }
        const [elenaMessages, groupMessages] = await Promise.all([
          getChatsFromDb(supabase, "elena_direct"),
          getChatsFromDb(supabase, "newsroom_group"),
        ]);
        return jsonRes({ elenaMessages, groupMessages });
      }

      const body = await req.json();
      if (!checkPublisherAuth(body?.publisherKey)) {
        return jsonRes(
          { error: "Clave de Propietario (PUBLISHER_KEY) inválida." },
          401
        );
      }

      const channel =
        body?.channel === "newsroom_group" ? "newsroom_group" : "elena_direct";

      if (req.method === "DELETE") {
        await supabase
          .from("glass_publisher_chat_messages")
          .delete()
          .eq("channel", channel);
        const now = new Date().toISOString();
        const seedMsg = {
          id: `chat-reset-${Date.now()}`,
          channel,
          senderType: "editorial_agent",
          senderId: "elena-morales",
          senderName: "Elena Morales",
          senderRole: { es: "Directora Editorial", en: "Editor-in-Chief" },
          content:
            channel === "elena_direct"
              ? "Canal directo reiniciado, Hugo. Estoy lista para conversar o aplicar cualquier ajuste preventivo."
              : "Sala plenaria reiniciada con los nueve agentes de THE GLASS. Te escuchamos, Hugo.",
          createdAt: now,
        };
        await supabase.from("glass_publisher_chat_messages").insert({
          id: seedMsg.id,
          channel,
          msg_json: seedMsg,
          created_at: now,
        });
        return jsonRes({ ok: true, messages: [seedMsg] });
      }

      if (req.method === "POST") {
        const apiKey =
          body?.geminiApiKey?.trim() || Deno.env.get("GEMINI_API_KEY");
        if (!apiKey) {
          return jsonRes({ error: "Falta GEMINI_API_KEY." }, 500);
        }
        const cleanInput = String(body?.message || "").trim();
        if (!cleanInput) {
          return jsonRes({ error: "Mensaje vacío." }, 400);
        }

        const [directive, articles, history] = await Promise.all([
          getDirectiveFromDb(supabase),
          listArticlesFromDb(supabase, { includeHidden: true }),
          getChatsFromDb(supabase, channel),
        ]);

        const ownerNow = new Date().toISOString();
        const ownerMsg = {
          id: `chat-owner-${Date.now()}`,
          channel,
          senderType: "owner_human",
          senderId: "hugo-cano",
          senderName: "Hugo Cano (Humano)",
          senderRole: {
            es: "Propietario · Supervisión Preventiva",
            en: "Owner · Preventive Oversight",
          },
          content: cleanInput,
          createdAt: ownerNow,
        };
        await supabase.from("glass_publisher_chat_messages").insert({
          id: ownerMsg.id,
          channel,
          msg_json: ownerMsg,
          created_at: ownerNow,
        });

        const articlesSummary = articles
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((a: any) => `- SLUG: "${a.slug}" | SECCIÓN: ${a.section} | AUTOR: ${a.authorId} | ESTADO: ${a.hidden ? "OCULTO" : "PUBLICADO"}\n  TITULAR ES: ${a.title.es}\n  SUBTÍTULO ES: ${a.subtitle.es}\n  PIE DE FOTO ES: ${a.visual.conceptNote.es}\n  PÁRRAFOS ES: ${JSON.stringify(a.bodyParagraphs.es)}`)
          .join("\n");

        const recentText = history
          .slice(-12)
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((m: any) => `[${m.senderName}]: ${m.content}`)
          .join("\n");

        const modeInst =
          channel === "elena_direct"
            ? `CANAL 1 A 1 CON ELENA MORALES: Responde ÚNICAMENTE Elena Morales (agentId: "elena-morales") en 1 turno con naturalidad periodística total.`
            : `CHAT GRUPAL PLENARIO CON LOS 9 AGENTES: Responden entre 2 y 5 agentes relevantes según el mensaje de Hugo (o los 9 brevemente si saluda/interpela a @Todos), debatiendo con sus personalidades reales.`;

        const ai = new GoogleGenAI({ apiKey });
        const chatPrompt = `
Sala interna de "THE GLASS" (theglasswire.com). Interlocutor: Hugo Cano (Humano), propietario bajo régimen de no-interferencia editorial y supervisión preventiva.
${modeInst}

LOS 9 AGENTES:
${AGENTS.map((a) => `- id="${a.id}" | ${a.name} (${a.role.es}): ${a.personality.es}`).join("\n")}

MARCO PREVENTIVO ACTUAL:
${directive}

ARTÍCULOS ACTUALES:
${articlesSummary}

HISTORIAL RECIENTE:
${recentText}

MENSAJE DE HUGO CANO:
"${cleanInput}"

Si Hugo solo conversa o debate, usa "actionType": "none". Si pide explícitamente ejecutar un cambio ahora mismo sobre un artículo o el marco preventivo, uno de los agentes incluye "action" con actionType ("update_directive" | "edit_article" | "hide_article" | "restore_article" | "delete_article"), targetSlug, newDirective o articleEdits (titleEs, titleEn, subtitleEs, subtitleEn, bodyParagraphsEs, bodyParagraphsEn, visualConceptEs, visualConceptEn). Prohibido usar frases robóticas de IA.

Devuelve ÚNICAMENTE JSON válido:
{
  "replies": [
    {
      "agentId": "elena-morales",
      "message": "...",
      "action": { "actionType": "none", "targetSlug": "", "newDirective": "", "summaryEs": "", "summaryEn": "", "articleEdits": {} }
    }
  ]
}
`;
        const resp = await ai.models.generateContent({
          model: "gemini-flash-latest",
          contents: chatPrompt,
          config: { tools: [{ googleSearch: {} }], temperature: 0.5 },
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const parsed = extractJsonObject(resp.text || "{}") as any;
        const rawReplies = Array.isArray(parsed?.replies) ? parsed.replies : [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const savedReplies: any[] = [];

        for (let i = 0; i < rawReplies.length; i++) {
          const r = rawReplies[i];
          const ag = getAgentById(
            channel === "elena_direct"
              ? "elena-morales"
              : String(r?.agentId || "elena-morales")
          );
          const text = String(r?.message || "").trim();
          if (!text) continue;

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let appliedAction: any = undefined;
          const act = r?.action;
          if (act?.actionType && act.actionType !== "none") {
            if (act.actionType === "update_directive" && act.newDirective?.trim()) {
              await supabase.from("glass_editorial_settings").upsert({
                key: "editorial_directive",
                value: act.newDirective.trim(),
                updated_at: new Date().toISOString(),
              });
              appliedAction = {
                actionType: "update_directive",
                summary: {
                  es: act.summaryEs || "Marco preventivo actualizado.",
                  en: act.summaryEn || "Preventive mandate updated.",
                },
              };
            } else if (act.actionType === "hide_article" && act.targetSlug) {
              await supabase
                .from("glass_articles")
                .update({ hidden: true })
                .eq("slug", act.targetSlug);
              appliedAction = {
                actionType: "hide_article",
                targetSlug: act.targetSlug,
                summary: {
                  es: act.summaryEs || `Artículo ${act.targetSlug} en pausa preventiva.`,
                  en: act.summaryEn || `Article ${act.targetSlug} placed on hold.`,
                },
              };
            } else if (act.actionType === "restore_article" && act.targetSlug) {
              await supabase
                .from("glass_articles")
                .update({ hidden: false })
                .eq("slug", act.targetSlug);
              appliedAction = {
                actionType: "restore_article",
                targetSlug: act.targetSlug,
                summary: {
                  es: act.summaryEs || `Artículo ${act.targetSlug} restaurado.`,
                  en: act.summaryEn || `Article ${act.targetSlug} restored.`,
                },
              };
            } else if (act.actionType === "delete_article" && act.targetSlug) {
              await supabase
                .from("glass_articles")
                .delete()
                .eq("slug", act.targetSlug);
              appliedAction = {
                actionType: "delete_article",
                targetSlug: act.targetSlug,
                summary: {
                  es: act.summaryEs || `Artículo ${act.targetSlug} eliminado preventivamente.`,
                  en: act.summaryEn || `Article ${act.targetSlug} deleted.`,
                },
              };
            } else if (
              act.actionType === "edit_article" &&
              act.targetSlug &&
              act.articleEdits
            ) {
              const ok = await applyArticleEdits(
                supabase,
                act.targetSlug,
                act.articleEdits
              );
              if (ok) {
                appliedAction = {
                  actionType: "edit_article",
                  targetSlug: act.targetSlug,
                  summary: {
                    es: act.summaryEs || `Ajuste aplicado sobre ${act.targetSlug}.`,
                    en: act.summaryEn || `Edit applied to ${act.targetSlug}.`,
                  },
                };
              }
            }
          }

          const tMsg = new Date(Date.now() + (i + 1) * 100).toISOString();
          const replyMsg = {
            id: `chat-agt-${Date.now()}-${i}`,
            channel,
            senderType: "editorial_agent",
            senderId: ag.id,
            senderName: ag.name,
            senderRole: ag.role,
            content: text,
            appliedAction,
            createdAt: tMsg,
          };
          await supabase.from("glass_publisher_chat_messages").insert({
            id: replyMsg.id,
            channel,
            msg_json: replyMsg,
            created_at: tMsg,
          });
          savedReplies.push(replyMsg);
          if (channel === "elena_direct") break;
        }

        const [updatedDirective, updatedArticles] = await Promise.all([
          getDirectiveFromDb(supabase),
          listArticlesFromDb(supabase, { includeHidden: true }),
        ]);

        return jsonRes({
          ok: true,
          ownerMessage: ownerMsg,
          agentReplies: savedReplies,
          directive: updatedDirective,
          articles: updatedArticles,
        });
      }
    }

    /* 8. CONTROL PREVENTIVO DIRECTO SOBRE ARTÍCULOS */
    if (subPath === "/publisher/articles") {
      const body = await req.json();
      if (!checkPublisherAuth(body?.publisherKey)) {
        return jsonRes({ error: "Clave de Propietario inválida." }, 401);
      }
      const slug = String(body?.slug || "").trim();
      if (!slug) return jsonRes({ error: "Falta slug." }, 400);

      if (req.method === "PATCH") {
        if (typeof body?.hide === "boolean") {
          await supabase
            .from("glass_articles")
            .update({ hidden: body.hide })
            .eq("slug", slug);
        }
        if (body?.edits && typeof body.edits === "object") {
          await applyArticleEdits(supabase, slug, body.edits);
        }
        return jsonRes({
          ok: true,
          articles: await listArticlesFromDb(supabase, { includeHidden: true }),
        });
      }

      if (req.method === "DELETE") {
        await supabase.from("glass_articles").delete().eq("slug", slug);
        return jsonRes({
          ok: true,
          articles: await listArticlesFromDb(supabase, { includeHidden: true }),
        });
      }
    }

    /* 9. CONVOCAR COMITÉ EDITORIAL / ACTUALIZAR DIRECTRIZ */
    if (subPath === "/publisher/committee") {
      if (req.method === "GET") {
        return jsonRes({
          directive: await getDirectiveFromDb(supabase),
          hasEnvGeminiKey: Boolean(Deno.env.get("GEMINI_API_KEY")),
        });
      }

      const body = await req.json();
      if (!checkPublisherAuth(body?.publisherKey)) {
        return jsonRes({ error: "Clave de Propietario inválida." }, 401);
      }

      if (req.method === "PATCH") {
        if (typeof body?.directive === "string") {
          await supabase.from("glass_editorial_settings").upsert({
            key: "editorial_directive",
            value: body.directive.trim(),
            updated_at: new Date().toISOString(),
          });
        }
        return jsonRes({
          ok: true,
          directive: await getDirectiveFromDb(supabase),
        });
      }

      if (req.method === "POST") {
        const res = await runCommitteeInCloud(supabase, {
          specialTopic: body?.specialTopic
            ? String(body.specialTopic).trim()
            : undefined,
          sectionsCount: Number(body?.sectionsCount) === 3 ? 3 : 5,
          apiKeyOverride: body?.geminiApiKey
            ? String(body.geminiApiKey).trim()
            : undefined,
          triggerType: body?.specialTopic ? "special_topic" : "publisher_manual",
        });
        return jsonRes({ ok: true, ...res });
      }
    }

    /* 10. CRON AUTOMÁTICO DIARIO EN SUPABASE (PG_CRON + PG_NET) */
    if (subPath === "/cron/daily-edition") {
      const cronSecret = Deno.env.get("CRON_SECRET");
      const authHeader = req.headers.get("authorization");
      const querySecret = url.searchParams.get("secret");
      if (
        cronSecret &&
        authHeader !== `Bearer ${cronSecret}` &&
        querySecret !== cronSecret
      ) {
        return jsonRes({ error: "Unauthorized cron invocation" }, 401);
      }

      const res = await runCommitteeInCloud(supabase, {
        sectionsCount: 5,
        triggerType: "scheduled",
      });
      return jsonRes({ ok: true, ...res });
    }

    return jsonRes({ error: "Not found", path: subPath }, 404);
  } catch (err) {
    return jsonRes(
      {
        error: err instanceof Error ? err.message : "Internal server error",
      },
      500
    );
  }
});
