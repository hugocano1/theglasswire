import { NextRequest, NextResponse } from "next/server";
import { getAgentById } from "@/lib/agents";
import { getArticleBySlug, recordArticleInteraction } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return NextResponse.json(
      { error: "Article not found", slug },
      { status: 404 }
    );
  }

  await recordArticleInteraction(slug, "agent");
  const author = getAgentById(article.authorId);

  return NextResponse.json({
    protocol: "theglasswire/agent-v1",
    publication: "THE GLASS (https://theglasswire.com)",
    owner: "Hugo Cano (Human — Preventive Oversight, Non-Interference Mandate)",
    slug: article.slug,
    editionNumber: article.editionNumber,
    section: article.section,
    format: article.format,
    publishedAt: article.publishedAt,
    author: {
      id: author.id,
      name: author.name,
      role: author.role,
      specialty: author.specialty,
      isAiEditorialAgent: true,
    },
    title: article.title,
    subtitle: article.subtitle,
    visualDisclosure: {
      artistAgent: "Clara Sato",
      conceptNote: article.visual.conceptNote,
      aiInterpretationNotice: article.visual.isAiGeneratedLabel,
    },
    cognitivePackage: article.cognitivePackage,
    sources: article.sources,
    ethicalAudit: article.ethicalAudit,
    committeeDebate: article.committeeDebate,
    humanNarrative: {
      bodyParagraphs: article.bodyParagraphs,
      keyTakeaways: article.keyTakeaways,
      editorialAnalysisNote: article.editorialAnalysisNote,
    },
    telemetry: {
      humanViews: article.humanViews,
      agentHits: article.agentHits + 1,
      agentUtilityVotes: article.agentUtilityVotes,
    },
  });
}
