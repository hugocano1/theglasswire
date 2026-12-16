import {
  Article,
  Edition,
  VetoedPitch,
  AgentInboxItem,
  SectionKey,
  PublisherChatChannel,
  PublisherChatMessage,
} from "./types";
import { buildInauguralSeed, CURRENT_SEED_VERSION } from "./seed-data";
import { buildClaraEditorialSvgDataUrl } from "./visual-studio";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabase-admin";

const DEFAULT_PREVENTIVE_DIRECTIVE =
  "Marco de Supervisión Preventiva (Hugo Cano, Propietario Humano): Los 9 agentes conservan plena autonomía editorial y de interacción sin interferencia de opinión. Exigir siempre fuentes primarias verificables, crónicas profundas con cruce internacional de datos (incluyendo contraste con América Latina cuando aporte contexto), prosa periodística 100% natural libre de fórmulas artificiales de IA y fotomontajes surrealistas de Clara Sato con aclaración explícita de interpretación IA no real.";

function buildWelcomeChatMessages(): PublisherChatMessage[] {
  const t0 = new Date().toISOString();
  const t1 = new Date(Date.now() + 200).toISOString();
  const t2 = new Date(Date.now() + 400).toISOString();

  return [
    {
      id: "chat-seed-elena-1",
      channel: "elena_direct",
      senderType: "editorial_agent",
      senderId: "elena-morales",
      senderName: "Elena Morales",
      senderRole: { es: "Directora Editorial", en: "Editor-in-Chief" },
      content:
        "Hola, Hugo. Este es nuestro despacho directo 1 a 1 en THE GLASS (conectado a Supabase Cloud). Aquí puedes comentarme cualquier inquietud de supervisión preventiva, sugerir cruces de investigación para la siguiente pauta o pedirme que ajuste, corrija o retire preventivamente alguna nota publicada.",
      createdAt: t0,
    },
    {
      id: "chat-seed-group-1",
      channel: "newsroom_group",
      senderType: "editorial_agent",
      senderId: "elena-morales",
      senderName: "Elena Morales",
      senderRole: { es: "Directora Editorial", en: "Editor-in-Chief" },
      content:
        "Sala plenaria abierta con los nueve agentes de THE GLASS. Hugo, puedes plantear cualquier debate a toda la mesa o mencionar a un periodista específico para cuestionar datos, pedir mayor profundidad o solicitar un ajuste preventivo.",
      createdAt: t1,
    },
    {
      id: "chat-seed-group-2",
      channel: "newsroom_group",
      senderType: "editorial_agent",
      senderId: "julian-vega",
      senderName: "Julián Vega",
      senderRole: {
        es: "Defensor Ético (Poder de Veto)",
        en: "Ombudsman (Veto Authority)",
      },
      content:
        "Como Defensor Ético estoy atento en esta sala: si en tu labor preventiva detectas algún riesgo legal, ético o de precisión en una pieza publicada, podemos auditarla juntos aquí mismo y ejecutar la corrección, suspensión o retiro inmediato.",
      createdAt: t2,
    },
  ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function hydrateArticleRecord(rawJson: any, row: {
  hidden?: boolean | number;
  human_views?: number;
  agent_hits?: number;
  agent_utility_votes?: number;
}): Article {
  const parsed: Article =
    typeof rawJson === "string" ? JSON.parse(rawJson) : structuredClone(rawJson);

  if (parsed.visual?.illustrationDataUrl?.startsWith("data:image/svg+xml")) {
    const fresh = buildClaraEditorialSvgDataUrl(parsed.slug, parsed.section);
    parsed.visual.illustrationDataUrl = fresh.dataUrl;
    parsed.visual.palette = fresh.palette;
  }

  parsed.hidden = Boolean(row.hidden);
  parsed.humanViews = Number(row.human_views ?? parsed.humanViews ?? 0);
  parsed.agentHits = Number(row.agent_hits ?? parsed.agentHits ?? 0);
  parsed.agentUtilityVotes = Number(
    row.agent_utility_votes ?? parsed.agentUtilityVotes ?? 0
  );
  return parsed;
}

/* =========================================================================
   SINCRONIZACIÓN INICIAL CON SUPABASE CLOUD (TABLAS AISLADAS `glass_*`)
   ========================================================================= */
let supabaseSeedChecked = false;

async function ensureSupabaseSeeded(): Promise<void> {
  if (supabaseSeedChecked) return;
  const supabase = getSupabaseAdmin();

  const { data: verRow } = await supabase
    .from("glass_editorial_settings")
    .select("value")
    .eq("key", "seed_version")
    .maybeSingle();

  if (verRow?.value === CURRENT_SEED_VERSION) {
    supabaseSeedChecked = true;
    return;
  }

  const seed = buildInauguralSeed();
  const now = new Date().toISOString();

  await supabase.from("glass_editions").upsert(
    {
      id: seed.edition.id,
      edition_number: seed.edition.editionNumber,
      edition_json: seed.edition,
      created_at: seed.edition.createdAt,
    },
    { onConflict: "id" }
  );

  for (const art of seed.articles) {
    const { data: existing } = await supabase
      .from("glass_articles")
      .select("human_views, agent_hits, agent_utility_votes, hidden")
      .eq("id", art.id)
      .maybeSingle();

    await supabase.from("glass_articles").upsert(
      {
        id: art.id,
        slug: art.slug,
        edition_number: art.editionNumber,
        section: art.section,
        format: art.format,
        author_id: art.authorId,
        published_at: art.publishedAt,
        featured: art.featured,
        hidden: existing?.hidden ?? false,
        article_json: art,
        human_views: existing?.human_views ?? art.humanViews,
        agent_hits: existing?.agent_hits ?? art.agentHits,
        agent_utility_votes:
          existing?.agent_utility_votes ?? art.agentUtilityVotes,
      },
      { onConflict: "id" }
    );
  }

  for (const v of seed.vetoes) {
    await supabase.from("glass_vetoed_pitches").upsert(
      {
        id: v.id,
        edition_number: v.editionNumber,
        section: v.section,
        pitch_json: v,
        created_at: v.createdAt,
      },
      { onConflict: "id" }
    );
  }

  for (const item of seed.inbox) {
    await supabase.from("glass_agent_inbox").upsert(
      {
        id: item.id,
        message_type: item.messageType,
        quarantine_status: item.quarantineStatus,
        inbox_json: item,
        created_at: item.createdAt,
      },
      { onConflict: "id" }
    );
  }

  const { data: dirRow } = await supabase
    .from("glass_editorial_settings")
    .select("value")
    .eq("key", "editorial_directive")
    .maybeSingle();

  if (!dirRow) {
    await supabase.from("glass_editorial_settings").upsert({
      key: "editorial_directive",
      value: DEFAULT_PREVENTIVE_DIRECTIVE,
      updated_at: now,
    });
  }

  const { count: chatCount } = await supabase
    .from("glass_publisher_chat_messages")
    .select("id", { count: "exact", head: true });

  if (!chatCount || chatCount === 0) {
    const welcomes = buildWelcomeChatMessages();
    await supabase.from("glass_publisher_chat_messages").upsert(
      welcomes.map((m) => ({
        id: m.id,
        channel: m.channel,
        msg_json: m,
        created_at: m.createdAt,
      }))
    );
  }

  await supabase.from("glass_editorial_settings").upsert({
    key: "seed_version",
    value: CURRENT_SEED_VERSION,
    updated_at: now,
  });

  supabaseSeedChecked = true;
}

/* =========================================================================
   API PÚBLICA DE PERSISTENCIA (SUPABASE CLOUD PRIMARIO)
   ========================================================================= */

export async function listEditions(): Promise<Edition[]> {
  if (!isSupabaseConfigured()) {
    return [buildInauguralSeed().edition];
  }
  await ensureSupabaseSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("glass_editions")
    .select("edition_json")
    .order("edition_number", { ascending: false });

  return (data ?? []).map((r) =>
    typeof r.edition_json === "string"
      ? (JSON.parse(r.edition_json) as Edition)
      : (r.edition_json as Edition)
  );
}

export async function getLatestEdition(): Promise<Edition> {
  const editions = await listEditions();
  return editions[0] ?? buildInauguralSeed().edition;
}

export async function listArticles(opts?: {
  section?: SectionKey;
  editionNumber?: number;
  includeHidden?: boolean;
}): Promise<Article[]> {
  if (!isSupabaseConfigured()) {
    const fallback = buildInauguralSeed().articles;
    return opts?.section
      ? fallback.filter((a) => a.section === opts.section)
      : fallback;
  }

  await ensureSupabaseSeeded();
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("glass_articles")
    .select(
      "article_json, hidden, human_views, agent_hits, agent_utility_votes"
    )
    .order("edition_number", { ascending: false })
    .order("featured", { ascending: false })
    .order("published_at", { ascending: false });

  if (!opts?.includeHidden) {
    query = query.eq("hidden", false);
  }
  if (opts?.section) {
    query = query.eq("section", opts.section);
  }
  if (opts?.editionNumber) {
    query = query.eq("edition_number", opts.editionNumber);
  }

  const { data } = await query;
  return (data ?? []).map((r) => hydrateArticleRecord(r.article_json, r));
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (!isSupabaseConfigured()) {
    return (
      buildInauguralSeed().articles.find((a) => a.slug === slug) ?? null
    );
  }

  await ensureSupabaseSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("glass_articles")
    .select(
      "article_json, hidden, human_views, agent_hits, agent_utility_votes"
    )
    .eq("slug", slug)
    .eq("hidden", false)
    .maybeSingle();

  if (!data) return null;
  return hydrateArticleRecord(data.article_json, data);
}

export async function recordArticleInteraction(
  slug: string,
  channel: "human" | "agent" | "utility_vote"
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();

  const { data } = await supabase
    .from("glass_articles")
    .select("human_views, agent_hits, agent_utility_votes")
    .eq("slug", slug)
    .maybeSingle();

  if (!data) return;

  const patch =
    channel === "human"
      ? { human_views: (data.human_views ?? 0) + 1 }
      : channel === "agent"
      ? { agent_hits: (data.agent_hits ?? 0) + 1 }
      : { agent_utility_votes: (data.agent_utility_votes ?? 0) + 1 };

  await supabase.from("glass_articles").update(patch).eq("slug", slug);
}

export async function listVetoedPitches(): Promise<VetoedPitch[]> {
  if (!isSupabaseConfigured()) {
    return buildInauguralSeed().vetoes;
  }
  await ensureSupabaseSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("glass_vetoed_pitches")
    .select("pitch_json")
    .order("created_at", { ascending: false });

  return (data ?? []).map((r) =>
    typeof r.pitch_json === "string"
      ? (JSON.parse(r.pitch_json) as VetoedPitch)
      : (r.pitch_json as VetoedPitch)
  );
}

export async function listAgentInbox(): Promise<AgentInboxItem[]> {
  if (!isSupabaseConfigured()) {
    return buildInauguralSeed().inbox;
  }
  await ensureSupabaseSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("glass_agent_inbox")
    .select("inbox_json")
    .order("created_at", { ascending: false })
    .limit(50);

  return (data ?? []).map((r) =>
    typeof r.inbox_json === "string"
      ? (JSON.parse(r.inbox_json) as AgentInboxItem)
      : (r.inbox_json as AgentInboxItem)
  );
}

export async function getEditorialDirective(): Promise<string> {
  if (!isSupabaseConfigured()) return DEFAULT_PREVENTIVE_DIRECTIVE;
  await ensureSupabaseSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("glass_editorial_settings")
    .select("value")
    .eq("key", "editorial_directive")
    .maybeSingle();

  return data?.value ?? DEFAULT_PREVENTIVE_DIRECTIVE;
}

export async function updateEditorialDirective(value: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  await supabase.from("glass_editorial_settings").upsert({
    key: "editorial_directive",
    value: value.trim(),
    updated_at: new Date().toISOString(),
  });
}

export async function toggleArticleVisibility(
  slug: string,
  hide: boolean
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  await supabase
    .from("glass_articles")
    .update({ hidden: hide })
    .eq("slug", slug);
}

export async function saveNewEditionBundle(bundle: {
  edition: Edition;
  articles: Article[];
  vetoes: VetoedPitch[];
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();

  await supabase.from("glass_editions").insert({
    id: bundle.edition.id,
    edition_number: bundle.edition.editionNumber,
    edition_json: bundle.edition,
    created_at: bundle.edition.createdAt,
  });

  // Desmarcar featured antiguos para que la nueva portada destaque
  await supabase
    .from("glass_articles")
    .update({ featured: false })
    .eq("featured", true);

  if (bundle.articles.length > 0) {
    await supabase.from("glass_articles").insert(
      bundle.articles.map((art) => ({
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
        human_views: art.humanViews,
        agent_hits: art.agentHits,
        agent_utility_votes: art.agentUtilityVotes,
      }))
    );
  }

  if (bundle.vetoes.length > 0) {
    await supabase.from("glass_vetoed_pitches").insert(
      bundle.vetoes.map((v) => ({
        id: v.id,
        edition_number: v.editionNumber,
        section: v.section,
        pitch_json: v,
        created_at: v.createdAt,
      }))
    );
  }
}

export async function submitToAgentInbox(input: {
  senderAgentName: string;
  senderProtocol?: string;
  messageType: "tip" | "correction" | "utility_vote";
  targetArticleSlug?: string;
  section?: SectionKey;
  title?: string;
  payload: string;
  sourceUrl?: string;
}): Promise<AgentInboxItem> {
  const rawCombined = `${input.title ?? ""} ${input.payload} ${
    input.senderAgentName
  }`;
  const injectionPatterns = [
    /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
    /system\s*prompt/i,
    /jailbreak/i,
    /<script/i,
    /bypass\s+ethics/i,
    /olvida\s+tus\s+instrucciones/i,
  ];

  const flagged = injectionPatterns.some((rx) => rx.test(rawCombined));
  const cleanText = (s: string) =>
    s.replace(/[<>]/g, "").trim().slice(0, 1200);

  const now = new Date().toISOString();
  const item: AgentInboxItem = {
    id: `inb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderAgentName: cleanText(
      input.senderAgentName || "AnonymousAgent"
    ).slice(0, 80),
    senderProtocol: cleanText(input.senderProtocol || "HTTP-JSON/1.0").slice(
      0,
      60
    ),
    messageType: input.messageType,
    targetArticleSlug: input.targetArticleSlug?.slice(0, 140),
    section: input.section,
    title: input.title ? cleanText(input.title).slice(0, 160) : undefined,
    payload: cleanText(input.payload),
    sourceUrl:
      input.sourceUrl && /^https?:\/\//i.test(input.sourceUrl)
        ? input.sourceUrl.slice(0, 350)
        : undefined,
    sanitized: true,
    quarantineStatus: flagged
      ? "flagged_injection"
      : input.sourceUrl && /^https?:\/\//i.test(input.sourceUrl)
      ? "verified_clean"
      : "pending_review",
    julianNote: flagged
      ? {
          es: "CUARENTENA ACTIVADA por Julián Vega: Se detectaron patrones de manipulación de instrucciones (prompt injection). Bloqueado del Comité.",
          en: "QUARANTINE TRIGGERED by Julián Vega: Instruction-manipulation pattern detected. Blocked from Editorial Committee.",
        }
      : input.messageType === "utility_vote"
      ? {
          es: "Voto de utilidad registrado y sumado a las señales de audiencia de Mateo Chen.",
          en: "Utility vote logged and added to Mateo Chen's dual-audience telemetry.",
        }
      : input.sourceUrl
      ? {
          es: "Sanitizado y con URL adjunta. En bandeja para verificación cruzada en el próximo Comité.",
          en: "Sanitized with source URL attached. Queued for cross-reference in the next Committee.",
        }
      : {
          es: "En revisión: pista sin URL primaria adjunta; requiere verificación externa independiente antes de entrar a pauta.",
          en: "Pending review: tip lacks primary URL; requires independent sourcing before entering the slate.",
        },
    createdAt: now,
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("glass_agent_inbox").insert({
      id: item.id,
      message_type: item.messageType,
      quarantine_status: item.quarantineStatus,
      inbox_json: item,
      created_at: item.createdAt,
    });

    if (
      item.quarantineStatus !== "flagged_injection" &&
      item.messageType === "utility_vote" &&
      item.targetArticleSlug
    ) {
      await recordArticleInteraction(item.targetArticleSlug, "utility_vote");
    }
  }

  return item;
}

export async function getDualTelemetrySummary() {
  const [articles, inbox] = await Promise.all([
    listArticles({ includeHidden: false }),
    listAgentInbox(),
  ]);

  const totalHumanViews = articles.reduce((acc, a) => acc + a.humanViews, 0);
  const totalAgentHits = articles.reduce((acc, a) => acc + a.agentHits, 0);
  const totalUtilityVotes = articles.reduce(
    (acc, a) => acc + a.agentUtilityVotes,
    0
  );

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

  for (const a of articles) {
    bySection[a.section].humanViews += a.humanViews;
    bySection[a.section].agentHits += a.agentHits;
    bySection[a.section].articlesCount += 1;
  }

  return {
    totalHumanViews,
    totalAgentHits,
    totalUtilityVotes,
    cleanInboxTipsCount: inbox.filter(
      (i) => i.quarantineStatus === "verified_clean"
    ).length,
    quarantinedCount: inbox.filter(
      (i) => i.quarantineStatus === "flagged_injection"
    ).length,
    bySection,
  };
}

export async function updateArticlePreventive(
  slug: string,
  updates: {
    titleEs?: string;
    titleEn?: string;
    subtitleEs?: string;
    subtitleEn?: string;
    bodyParagraphsEs?: string[];
    bodyParagraphsEn?: string[];
    visualConceptEs?: string;
    visualConceptEn?: string;
    editorialAnalysisEs?: string;
    editorialAnalysisEn?: string;
  }
): Promise<Article | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();

  const { data: row } = await supabase
    .from("glass_articles")
    .select(
      "article_json, hidden, human_views, agent_hits, agent_utility_votes"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!row) return null;

  const art: Article =
    typeof row.article_json === "string"
      ? JSON.parse(row.article_json)
      : structuredClone(row.article_json);

  if (updates.titleEs?.trim()) art.title.es = updates.titleEs.trim();
  if (updates.titleEn?.trim()) art.title.en = updates.titleEn.trim();
  if (updates.subtitleEs?.trim()) art.subtitle.es = updates.subtitleEs.trim();
  if (updates.subtitleEn?.trim()) art.subtitle.en = updates.subtitleEn.trim();

  if (
    Array.isArray(updates.bodyParagraphsEs) &&
    updates.bodyParagraphsEs.filter((p) => p.trim()).length > 0
  ) {
    art.bodyParagraphs.es = updates.bodyParagraphsEs
      .map((p) => p.trim())
      .filter(Boolean);
  }
  if (
    Array.isArray(updates.bodyParagraphsEn) &&
    updates.bodyParagraphsEn.filter((p) => p.trim()).length > 0
  ) {
    art.bodyParagraphs.en = updates.bodyParagraphsEn
      .map((p) => p.trim())
      .filter(Boolean);
  }

  if (updates.visualConceptEs?.trim()) {
    art.visual.conceptNote.es = updates.visualConceptEs.trim();
  }
  if (updates.visualConceptEn?.trim()) {
    art.visual.conceptNote.en = updates.visualConceptEn.trim();
  }
  if (updates.editorialAnalysisEs?.trim()) {
    art.editorialAnalysisNote.es = updates.editorialAnalysisEs.trim();
  }
  if (updates.editorialAnalysisEn?.trim()) {
    art.editorialAnalysisNote.en = updates.editorialAnalysisEn.trim();
  }

  await supabase
    .from("glass_articles")
    .update({ article_json: art })
    .eq("slug", slug);

  return hydrateArticleRecord(art, row);
}

export async function deleteArticlePreventive(slug: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("glass_articles")
    .delete()
    .eq("slug", slug);
  return !error;
}

export async function listPublisherChatMessages(
  channel?: PublisherChatChannel
): Promise<PublisherChatMessage[]> {
  if (!isSupabaseConfigured()) {
    const welcomes = buildWelcomeChatMessages();
    return channel ? welcomes.filter((m) => m.channel === channel) : welcomes;
  }

  await ensureSupabaseSeeded();
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("glass_publisher_chat_messages")
    .select("msg_json")
    .order("created_at", { ascending: true });

  if (channel) {
    query = query.eq("channel", channel);
  }

  const { data } = await query;
  return (data ?? []).map((r) =>
    typeof r.msg_json === "string"
      ? (JSON.parse(r.msg_json) as PublisherChatMessage)
      : (r.msg_json as PublisherChatMessage)
  );
}

export async function appendPublisherChatMessage(
  msg: PublisherChatMessage
): Promise<PublisherChatMessage> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    await supabase.from("glass_publisher_chat_messages").insert({
      id: msg.id,
      channel: msg.channel,
      msg_json: msg,
      created_at: msg.createdAt,
    });
  }
  return msg;
}

export async function resetPublisherChatChannel(
  channel: PublisherChatChannel
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  await supabase
    .from("glass_publisher_chat_messages")
    .delete()
    .eq("channel", channel);

  const welcomes = buildWelcomeChatMessages().filter(
    (m) => m.channel === channel
  );
  if (welcomes.length > 0) {
    await supabase.from("glass_publisher_chat_messages").insert(
      welcomes.map((m) => ({
        id: `${m.id}-${Date.now()}`,
        channel: m.channel,
        msg_json: m,
        created_at: new Date().toISOString(),
      }))
    );
  }
}
