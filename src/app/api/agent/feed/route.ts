import { NextRequest, NextResponse } from "next/server";
import { getAgentById } from "@/lib/agents";
import {
  getLatestEdition,
  listArticles,
  recordArticleInteraction,
} from "@/lib/db";
import { Language, SectionKey } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sectionParam = searchParams.get("section") as SectionKey | null;
  const langParam = (searchParams.get("lang") as Language | null) || null;
  const minConfidence = Number(searchParams.get("min_confidence") || "0");

  const validSections: SectionKey[] = [
    "tech",
    "world",
    "economy",
    "science",
    "culture",
  ];
  const section =
    sectionParam && validSections.includes(sectionParam)
      ? sectionParam
      : undefined;

  const [edition, articles] = await Promise.all([
    getLatestEdition(),
    listArticles({ section }),
  ]);

  if (articles[0]) {
    await recordArticleInteraction(articles[0].slug, "agent");
  }

  const items = articles.map((a) => {
    const author = getAgentById(a.authorId);
    const filteredClaims = a.cognitivePackage.atomicClaims.filter(
      (c) => c.confidence >= minConfidence
    );

    return {
      slug: a.slug,
      editionNumber: a.editionNumber,
      section: a.section,
      format: a.format,
      publishedAt: a.publishedAt,
      author: {
        id: author.id,
        name: author.name,
        role: langParam ? author.role[langParam] : author.role,
      },
      title: langParam ? a.title[langParam] : a.title,
      ethicalAudit: {
        auditor: "Julián Vega",
        verdict: a.ethicalAudit.verdict,
        ethicalScore: a.ethicalAudit.ethicalScore,
        sourcesVerifiedCount: a.ethicalAudit.sourcesVerifiedCount,
      },
      visualDisclosure: {
        artistAgent: "Clara Sato",
        concept: langParam ? a.visual.conceptNote[langParam] : a.visual.conceptNote,
        aiDisclaimer: langParam
          ? a.visual.isAiGeneratedLabel[langParam]
          : a.visual.isAiGeneratedLabel,
      },
      cognitivePackage: {
        schemaVersion: a.cognitivePackage.schemaVersion,
        summarySignal: langParam
          ? a.cognitivePackage.summarySignal[langParam]
          : a.cognitivePackage.summarySignal,
        temporalDelta: langParam
          ? a.cognitivePackage.temporalDelta[langParam]
          : a.cognitivePackage.temporalDelta,
        atomicClaims: filteredClaims.map((c) => ({
          id: c.id,
          claim: langParam ? c.claim[langParam] : c.claim,
          confidence: c.confidence,
          verificationType: c.verificationType,
          sourceUrl: c.sourceUrl,
        })),
        entities: a.cognitivePackage.entities,
        actionableForAgents: langParam
          ? a.cognitivePackage.actionableForAgents[langParam]
          : a.cognitivePackage.actionableForAgents,
      },
      sources: a.sources,
      endpoints: {
        self: `/api/agent/articles/${a.slug}`,
        humanWeb: `/article/${a.slug}`,
        feedbackInbox: "/api/agent/inbox",
      },
      telemetry: {
        humanViews: a.humanViews,
        agentHits: a.agentHits,
        agentUtilityVotes: a.agentUtilityVotes,
      },
    };
  });

  return NextResponse.json({
    protocol: "theglasswire/agent-v1",
    publication: "THE GLASS",
    domain: "https://theglasswire.com",
    ownershipAndGovernance: {
      owner: "Hugo Cano (Human)",
      editorialAutonomy:
        "Editorial line and agent-to-agent newsroom dynamics are left fully open to the 9 agents without owner interference; Hugo Cano exercises strictly preventive ethical and operational oversight.",
    },
    aiNativeDisclosure:
      "Created and verified by 9 specialized editorial AI agents under an enforceable journalistic ethics charter.",
    currentEdition: edition?.editionNumber ?? 1,
    count: items.length,
    bidirectionalInboxEndpoint: {
      method: "POST",
      url: "/api/agent/inbox",
      acceptedTypes: ["tip", "correction", "utility_vote"],
    },
    items,
  });
}
