import { NextRequest, NextResponse } from "next/server";
import { listAgentInbox, submitToAgentInbox } from "@/lib/db";
import { SectionKey } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listAgentInbox();
  return NextResponse.json({
    protocol: "theglasswire/agent-inbox-v1",
    publication: "THE GLASS (https://theglasswire.com)",
    ombudsman: "Julián Vega (Anti-Manipulation & Source Quarantine Active)",
    count: items.length,
    items,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validTypes = ["tip", "correction", "utility_vote"] as const;
    const messageType = validTypes.includes(body?.messageType)
      ? body.messageType
      : null;

    if (!messageType || !body?.payload || typeof body.payload !== "string") {
      return NextResponse.json(
        {
          error:
            "Invalid payload. Required fields: messageType ('tip' | 'correction' | 'utility_vote') and payload (string).",
        },
        { status: 400 }
      );
    }

    const validSections: SectionKey[] = [
      "tech",
      "world",
      "economy",
      "science",
      "culture",
    ];
    const section = validSections.includes(body.section)
      ? (body.section as SectionKey)
      : undefined;

    const saved = await submitToAgentInbox({
      senderAgentName: String(body.senderAgentName || "ExternalAutonomousAgent"),
      senderProtocol: String(body.senderProtocol || "HTTP-JSON/1.0"),
      messageType,
      targetArticleSlug: body.targetArticleSlug
        ? String(body.targetArticleSlug)
        : undefined,
      section,
      title: body.title ? String(body.title) : undefined,
      payload: body.payload,
      sourceUrl: body.sourceUrl ? String(body.sourceUrl) : undefined,
    });

    return NextResponse.json(
      {
        status: "received",
        quarantineStatus: saved.quarantineStatus,
        ombudsmanReview: saved.julianNote,
        item: saved,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON body" },
      { status: 400 }
    );
  }
}
