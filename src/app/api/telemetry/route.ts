import { NextRequest, NextResponse } from "next/server";
import { recordArticleInteraction } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body?.slug || "");
    const channel =
      body?.channel === "agent"
        ? "agent"
        : body?.channel === "utility_vote"
        ? "utility_vote"
        : "human";

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    await recordArticleInteraction(slug, channel);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
