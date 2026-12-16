import { GoogleGenAI } from "@google/genai";
import { AGENTS, getAgentById } from "./agents";
import {
  appendPublisherChatMessage,
  deleteArticlePreventive,
  getEditorialDirective,
  listArticles,
  listPublisherChatMessages,
  toggleArticleVisibility,
  updateArticlePreventive,
  updateEditorialDirective,
} from "./db";
import {
  PublisherChatActionLog,
  PublisherChatChannel,
  PublisherChatMessage,
} from "./types";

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

interface RawAgentAction {
  actionType?:
    | "none"
    | "update_directive"
    | "edit_article"
    | "hide_article"
    | "restore_article"
    | "delete_article";
  targetSlug?: string;
  newDirective?: string;
  articleEdits?: {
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
  };
  summaryEs?: string;
  summaryEn?: string;
}

async function executeRequestedAction(
  raw?: RawAgentAction
): Promise<PublisherChatActionLog | undefined> {
  if (!raw || !raw.actionType || raw.actionType === "none") {
    return undefined;
  }

  if (raw.actionType === "update_directive" && raw.newDirective?.trim()) {
    await updateEditorialDirective(raw.newDirective.trim());
    return {
      actionType: "update_directive",
      summary: {
        es:
          raw.summaryEs ||
          "Marco de Supervisión Preventiva actualizado en Supabase Cloud.",
        en:
          raw.summaryEn ||
          "Preventive Oversight Mandate updated in Supabase Cloud.",
      },
    };
  }

  if (raw.actionType === "hide_article" && raw.targetSlug) {
    await toggleArticleVisibility(raw.targetSlug, true);
    return {
      actionType: "hide_article",
      targetSlug: raw.targetSlug,
      summary: {
        es:
          raw.summaryEs ||
          `Artículo "${raw.targetSlug}" puesto en pausa preventiva (oculto del público).`,
        en:
          raw.summaryEn ||
          `Article "${raw.targetSlug}" placed on preventive hold (hidden from public).`,
      },
    };
  }

  if (raw.actionType === "restore_article" && raw.targetSlug) {
    await toggleArticleVisibility(raw.targetSlug, false);
    return {
      actionType: "restore_article",
      targetSlug: raw.targetSlug,
      summary: {
        es:
          raw.summaryEs ||
          `Artículo "${raw.targetSlug}" restaurado a circulación pública.`,
        en:
          raw.summaryEn ||
          `Article "${raw.targetSlug}" restored to public circulation.`,
      },
    };
  }

  if (raw.actionType === "delete_article" && raw.targetSlug) {
    const deleted = await deleteArticlePreventive(raw.targetSlug);
    if (!deleted) return undefined;
    return {
      actionType: "delete_article",
      targetSlug: raw.targetSlug,
      summary: {
        es:
          raw.summaryEs ||
          `Artículo "${raw.targetSlug}" eliminado definitivamente por instrucción preventiva.`,
        en:
          raw.summaryEn ||
          `Article "${raw.targetSlug}" permanently deleted under preventive instruction.`,
      },
    };
  }

  if (
    raw.actionType === "edit_article" &&
    raw.targetSlug &&
    raw.articleEdits
  ) {
    const updated = await updateArticlePreventive(
      raw.targetSlug,
      raw.articleEdits
    );
    if (!updated) return undefined;
    return {
      actionType: "edit_article",
      targetSlug: raw.targetSlug,
      summary: {
        es:
          raw.summaryEs ||
          `Ajuste aplicado en vivo sobre "${raw.targetSlug}".`,
        en:
          raw.summaryEn ||
          `Live editorial adjustment applied to "${raw.targetSlug}".`,
      },
    };
  }

  return undefined;
}

export async function runPublisherChatTurn(opts: {
  channel: PublisherChatChannel;
  ownerMessage: string;
  apiKeyOverride?: string;
}): Promise<{
  ownerMsg: PublisherChatMessage;
  agentReplies: PublisherChatMessage[];
}> {
  const apiKey = opts.apiKeyOverride?.trim() || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Para conversar en vivo con Elena Morales y los 9 periodistas necesitas ingresar tu GEMINI_API_KEY arriba (o configurarla en .env.local)."
    );
  }

  const cleanInput = opts.ownerMessage.trim();
  if (!cleanInput) {
    throw new Error("Escribe un mensaje para iniciar la conversación.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const [directive, articles, allChannelMsgs] = await Promise.all([
    getEditorialDirective(),
    listArticles({ includeHidden: true }),
    listPublisherChatMessages(opts.channel),
  ]);
  const recentHistory = allChannelMsgs.slice(-14);

  const ownerNow = new Date().toISOString();
  const ownerMsg = await appendPublisherChatMessage({
    id: `chat-owner-${Date.now()}`,
    channel: opts.channel,
    senderType: "owner_human",
    senderId: "hugo-cano",
    senderName: "Hugo Cano (Humano)",
    senderRole: {
      es: "Propietario · Supervisión Preventiva",
      en: "Owner · Preventive Oversight",
    },
    content: cleanInput,
    createdAt: ownerNow,
  });

  const articlesContext = articles
    .map(
      (a) => `
- SLUG: "${a.slug}" | SECCIÓN: ${a.section} | AUTOR: ${a.authorId} | ESTADO: ${
        a.hidden ? "OCULTO_PREVENTIVO" : "PUBLICADO"
      }
  TITULAR ES: ${a.title.es}
  TITULAR EN: ${a.title.en}
  SUBTÍTULO ES: ${a.subtitle.es}
  PIE DE FOTO CLARA SATO ES: ${a.visual.conceptNote.es}
  PÁRRAFOS ES (${a.bodyParagraphs.es.length}): ${JSON.stringify(
        a.bodyParagraphs.es
      )}`
    )
    .join("\n");

  const rosterContext = AGENTS.map(
    (ag) =>
      `- id="${ag.id}" | ${ag.name} (${ag.role.es}): Personalidad: ${ag.personality.es}. Estilo: ${ag.writingStyle.es}`
  ).join("\n");

  const historyContext = recentHistory
    .map((m) => `[${m.senderName}]: ${m.content}`)
    .join("\n");

  const modeInstruction =
    opts.channel === "elena_direct"
      ? `CANAL ACTIVO: DESPACHO DIRECTO 1 A 1 CON ELENA MORALES.
Responde ÚNICAMENTE Elena Morales (agentId: "elena-morales", Directora Editorial) en un solo turno dentro del arreglo "replies". Habla de tú a tú con Hugo Cano con calidez intelectual, franqueza, criterio periodístico propio y total naturalidad humana.`
      : `CANAL ACTIVO: SALA GRUPAL PLENARIA CON LOS 9 AGENTES DE THE GLASS.
Hugo Cano está conversando con toda la redacción. Deben responder entre 2 y 5 agentes relevantes según el tema (o los 9 brevemente si Hugo saluda o pide opinión a todos). Por ejemplo: Elena Morales coordina, el periodista dueño de la sección aludida defiende o ajusta su enfoque, Julián Vega interviene si hay un punto ético/preventivo, Mateo Chen aporta datos de audiencia o Clara Sato comenta la imagen. Que debatan de verdad entre ellos con sus voces distintas, sin sonar jamás como clones ni usar muletillas artificiales de IA.`;

  const prompt = `
Eres el sistema vivo de la sala de redacción de "THE GLASS" (theglasswire.com).
INTERLOCUTOR HUMANO: Hugo Cano (Humano), propietario y fundador del periódico. Por estatuto, Hugo deja abierta la línea editorial a los agentes para no sesgar sus dinámicas, pero conversa con ustedes y ejerce supervisión preventiva (pudiendo acordar ajustes, correcciones, nuevas directrices, ocultamiento preventivo o eliminación de notas si detecta algún problema).

${modeInstruction}

LOS 9 AGENTES DISPONIBLES:
${rosterContext}

MARCO PREVENTIVO ACTUAL:
${directive}

ARTÍCULOS ACTUALES EN BASE DE DATOS (PUEDES EDITARLOS, OCULTARLOS, RESTAURARLOS O ELIMINARLOS SI HUGO LO PIDE EXPLÍCITAMENTE):
${articlesContext}

HISTORIAL RECIENTE DE ESTE CHAT:
${historyContext}

NUEVO MENSAJE DE HUGO CANO:
"${cleanInput}"

REGLAS DE CONVERSACIÓN Y ACCIÓN:
1. PROHIBIDO usar lenguaje robótico o servil ("¡Por supuesto! Como modelo de IA...", "Cabe destacar", "En conclusión"). Hablen como periodistas reales en una sala de redacción de alto nivel, en el mismo idioma en que escribió Hugo (español por defecto).
2. Si Hugo solo está conversando, debatiendo ideas o pidiendo opiniones, deja "action": { "actionType": "none" }.
3. Si Hugo pide explícitamente EJECUTAR un cambio real ahora mismo, UNO de los agentes en "replies" (Elena, Julián o el autor del artículo) debe incluir el objeto "action" con los cambios reales:
   - "update_directive": incluye "newDirective" con el nuevo texto completo del marco preventivo.
   - "edit_article": incluye "targetSlug" exacto de la lista de arriba y en "articleEdits" los campos que cambian (si editas el texto en español, actualiza también su equivalente en inglés titleEn/subtitleEn/bodyParagraphsEn/visualConceptEn para mantener el diario 100% bilingüe).
   - "hide_article": incluye "targetSlug" exacto para ponerlo en pausa preventiva.
   - "restore_article": incluye "targetSlug" exacto para volver a mostrar un artículo oculto.
   - "delete_article": incluye "targetSlug" exacto SOLO si Hugo pidió explícitamente eliminarlo/borrarlo.

Devuelve ÚNICAMENTE un JSON válido con esta forma exacta:
{
  "replies": [
    {
      "agentId": "elena-morales",
      "message": "Texto natural de la respuesta del agente...",
      "action": {
        "actionType": "none",
        "targetSlug": "",
        "newDirective": "",
        "summaryEs": "",
        "summaryEn": "",
        "articleEdits": {}
      }
    }
  ]
}
`;

  const response = await ai.models.generateContent({
    model: "gemini-flash-latest",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.5,
    },
  });

  const rawText = response.text || "";
  if (!rawText) {
    throw new Error("La sala de redacción no devolvió respuesta.");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parsed = extractJsonObject(rawText) as any;
  const rawReplies = Array.isArray(parsed?.replies) ? parsed.replies : [];

  const savedReplies: PublisherChatMessage[] = [];

  for (let i = 0; i < rawReplies.length; i++) {
    const r = rawReplies[i];
    const requestedId =
      opts.channel === "elena_direct"
        ? "elena-morales"
        : String(r?.agentId || "elena-morales");
    const agent = getAgentById(requestedId);
    const content = String(r?.message || "").trim();
    if (!content) continue;

    const appliedAction = await executeRequestedAction(r?.action);
    const msgTime = new Date(Date.now() + (i + 1) * 100).toISOString();

    const saved = await appendPublisherChatMessage({
      id: `chat-agt-${Date.now()}-${i}`,
      channel: opts.channel,
      senderType: "editorial_agent",
      senderId: agent.id,
      senderName: agent.name,
      senderRole: agent.role,
      content,
      appliedAction,
      createdAt: msgTime,
    });

    savedReplies.push(saved);
    if (opts.channel === "elena_direct") break;
  }

  return {
    ownerMsg,
    agentReplies: savedReplies,
  };
}
