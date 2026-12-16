import { NextRequest, NextResponse } from "next/server";
import { runEditorialCommitteeCycle } from "@/lib/editorial-engine";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const querySecret = new URL(req.url).searchParams.get("secret");

  if (
    cronSecret &&
    authHeader !== `Bearer ${cronSecret}` &&
    querySecret !== cronSecret
  ) {
    return NextResponse.json(
      { error: "Unauthorized cron invocation" },
      { status: 401 }
    );
  }

  try {
    const result = await runEditorialCommitteeCycle({
      sectionsCount: 5,
      triggerType: "scheduled",
    });

    return NextResponse.json({
      ok: true,
      publication: "THE GLASS (https://theglasswire.com)",
      editionNumber: result.edition.editionNumber,
      articlesCount: result.articlesCount,
      vetoesCount: result.vetoesCount,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Scheduled committee execution failed",
      },
      { status: 500 }
    );
  }
}
