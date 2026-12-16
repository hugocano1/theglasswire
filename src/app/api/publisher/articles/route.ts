import { NextRequest, NextResponse } from "next/server";
import {
  deleteArticlePreventive,
  listArticles,
  toggleArticleVisibility,
  updateArticlePreventive,
} from "@/lib/db";

function checkPublisherAuth(keyFromClient?: string): boolean {
  const expected = process.env.PUBLISHER_KEY;
  if (!expected) return false;
  return Boolean(keyFromClient && keyFromClient === expected);
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!checkPublisherAuth(body?.publisherKey)) {
      return NextResponse.json(
        { error: "Clave de Propietario inválida." },
        { status: 401 }
      );
    }

    const slug = String(body?.slug || "").trim();
    if (!slug) {
      return NextResponse.json({ error: "Falta slug." }, { status: 400 });
    }

    if (typeof body?.hide === "boolean") {
      await toggleArticleVisibility(slug, body.hide);
    }

    if (body?.edits && typeof body.edits === "object") {
      await updateArticlePreventive(slug, body.edits);
    }

    return NextResponse.json({
      ok: true,
      articles: await listArticles({ includeHidden: true }),
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo aplicar el ajuste preventivo." },
      { status: 400 }
    );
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

    const slug = String(body?.slug || "").trim();
    if (!slug) {
      return NextResponse.json({ error: "Falta slug." }, { status: 400 });
    }

    await deleteArticlePreventive(slug);

    return NextResponse.json({
      ok: true,
      articles: await listArticles({ includeHidden: true }),
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo eliminar el artículo." },
      { status: 400 }
    );
  }
}
