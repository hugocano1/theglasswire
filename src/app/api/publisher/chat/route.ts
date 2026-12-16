import { NextRequest, NextResponse } from "next/server";
import {
  getEditorialDirective,
  listArticles,
  listPublisherChatMessages,
  resetPublisherChatChannel,
} from "@/lib/db";
import { runPublisherChatTurn } from "@/lib/publisher-chat-engine";
import { PublisherChatChannel } from "@/lib/types";

function checkPublisherAuth(keyFromClient?: string): boolean {
  const expected = process.env.PUBLISHER_KEY;
  if (!expected) return false;
  return Boolean(keyFromClient && keyFromClient === expected);
}

export async function GET() {
  const [elenaMessages, groupMessages] = await Promise.all([
    listPublisherChatMessages("elena_direct"),
    listPublisherChatMessages("newsroom_group"),
  ]);
  return NextResponse.json({
    elenaMessages,
    groupMessages,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!checkPublisherAuth(body?.publisherKey)) {
      return NextResponse.json(
        {
          error:
            "Clave de Propietario (PUBLISHER_KEY) inválida. Por defecto en local es: glass-publisher-2026",
        },
        { status: 401 }
      );
    }

    const channel: PublisherChatChannel =
      body?.channel === "newsroom_group" ? "newsroom_group" : "elena_direct";

    const result = await runPublisherChatTurn({
      channel,
      ownerMessage: String(body?.message || ""),
      apiKeyOverride: body?.geminiApiKey
        ? String(body.geminiApiKey).trim()
        : undefined,
    });

    const [directive, articles] = await Promise.all([
      getEditorialDirective(),
      listArticles({ includeHidden: true }),
    ]);

    return NextResponse.json({
      ok: true,
      ownerMessage: result.ownerMsg,
      agentReplies: result.agentReplies,
      directive,
      articles,
    });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Error inesperado en la sala de conversación.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    if (!checkPublisherAuth(body?.publisherKey)) {
      return NextResponse.json(
        { error: "Clave de Propietario inválida." },
        { status: 401 }
      );
    }

    const channel: PublisherChatChannel =
      body?.channel === "newsroom_group" ? "newsroom_group" : "elena_direct";

    await resetPublisherChatChannel(channel);

    return NextResponse.json({
      ok: true,
      messages: await listPublisherChatMessages(channel),
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo reiniciar la conversación." },
      { status: 400 }
    );
  }
}
