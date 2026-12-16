import { NextRequest, NextResponse } from "next/server";
import {
  getEditorialDirective,
  toggleArticleVisibility,
  updateEditorialDirective,
} from "@/lib/db";
import { runEditorialCommitteeCycle } from "@/lib/editorial-engine";

function checkPublisherAuth(keyFromClient?: string): boolean {
  const expected = process.env.PUBLISHER_KEY;
  if (!expected) return false;
  return Boolean(keyFromClient && keyFromClient === expected);
}

export async function GET() {
  return NextResponse.json({
    directive: await getEditorialDirective(),
    hasEnvGeminiKey: Boolean(process.env.GEMINI_API_KEY),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!checkPublisherAuth(body?.publisherKey)) {
      return NextResponse.json(
        {
          error:
            "Clave de Publisher inválida. (Por defecto en local es: glass-publisher-2026)",
        },
        { status: 401 }
      );
    }

    const result = await runEditorialCommitteeCycle({
      specialTopic: body?.specialTopic
        ? String(body.specialTopic).trim()
        : undefined,
      sectionsCount: Number(body?.sectionsCount) === 3 ? 3 : 5,
      apiKeyOverride: body?.geminiApiKey
        ? String(body.geminiApiKey).trim()
        : undefined,
    });

    return NextResponse.json({
      ok: true,
      editionNumber: result.edition.editionNumber,
      editionTitle: result.edition.title,
      articlesCount: result.articlesCount,
      vetoesCount: result.vetoesCount,
    });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Error inesperado al ejecutar el Comité Editorial.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!checkPublisherAuth(body?.publisherKey)) {
      return NextResponse.json(
        { error: "Clave de Publisher inválida." },
        { status: 401 }
      );
    }

    if (typeof body?.directive === "string") {
      await updateEditorialDirective(body.directive);
    }
    if (typeof body?.toggleSlug === "string") {
      await toggleArticleVisibility(body.toggleSlug, Boolean(body.hide));
    }

    return NextResponse.json({
      ok: true,
      directive: await getEditorialDirective(),
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo actualizar la configuración." },
      { status: 400 }
    );
  }
}
