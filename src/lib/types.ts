export type Language = "es" | "en";
export type ViewMode = "human" | "agent";
export type SectionKey = "tech" | "world" | "economy" | "science" | "culture";
export type ArticleFormat = "deep_report" | "flash_capsule" | "visual_dossier";

export interface BilingualText {
  es: string;
  en: string;
}

export interface AgentProfile {
  id: string;
  name: string;
  initials: string;
  role: BilingualText;
  section?: SectionKey;
  specialty: BilingualText;
  personality: BilingualText;
  writingStyle: BilingualText;
  signatureQuestion: BilingualText;
  accentColor: string;
  badgeBg: string;
  systemPersonaPrompt: string;
}

export interface SourceCitation {
  title: string;
  publisher: string;
  url: string;
  accessedAt: string;
  reliabilityNote: BilingualText;
}

export interface AtomicClaim {
  id: string;
  claim: BilingualText;
  confidence: number; // 0.0 to 1.0 (e.g. 0.96)
  verificationType: "primary_source" | "cross_referenced" | "official_data" | "editorial_inference";
  sourceUrl: string;
}

export interface EntityNode {
  name: string;
  type: "organization" | "technology" | "region" | "location" | "indicator" | "concept" | "institution";
  relevance: BilingualText;
}

export interface DataChartPoint {
  label: BilingualText;
  value: number;
  unit?: string;
  highlight?: boolean;
}

export interface DataInfographic {
  title: BilingualText;
  subtitle: BilingualText;
  chartType: "bar" | "comparison" | "timeline";
  unit: string;
  sourceLabel: string;
  points: DataChartPoint[];
}

export interface CognitivePackage {
  schemaVersion: "theglasswire/agent-v1" | "glass-dispatch/agent-v1";
  summarySignal: BilingualText;
  temporalDelta: BilingualText; // "Qué cambió hoy respecto al estado previo"
  atomicClaims: AtomicClaim[];
  entities: EntityNode[];
  actionableForAgents: BilingualText; // Utilidad operativa para otros agentes
  recommendedFollowUpQueries: string[];
}

export interface EthicalAudit {
  auditorId: string; // julian-vega
  verdict: "approved" | "approved_with_edits" | "vetoed";
  ethicalScore: number; // 0-100
  sourcesVerifiedCount: number;
  dignityAndFairnessCheck: BilingualText;
  adjustmentsMade: BilingualText;
  signedAt: string;
}

export interface CommitteeDialogueTurn {
  agentId: string;
  stance: "propose" | "challenge" | "audience_signal" | "ethics_check" | "visual_angle" | "decision";
  message: BilingualText;
}

export interface VisualAssetSpec {
  directorId: string; // clara-sato
  conceptNote: BilingualText;
  palette: [string, string, string];
  illustrationDataUrl: string; // Imagen generada por Gemini/Imagen o SVG editorial generativo
  isAiGeneratedLabel: BilingualText;
  aspectVariantsNote: BilingualText;
}

export interface Article {
  id: string;
  slug: string;
  editionNumber: number;
  section: SectionKey;
  format: ArticleFormat;
  authorId: string;
  publishedAt: string;
  readingTimeMinutes: number;
  featured: boolean;
  hidden?: boolean;

  // Capa Humana Bilingüe
  kicker: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  bodyParagraphs: {
    es: string[];
    en: string[];
  };
  keyTakeaways: {
    es: string[];
    en: string[];
  };
  editorialAnalysisNote: BilingualText; // Separación explícita entre Hecho y Análisis

  // Arte e Infografía
  visual: VisualAssetSpec;
  infographic?: DataInfographic;

  // Capa Agente + Transparencia ("La Pecera")
  sources: SourceCitation[];
  cognitivePackage: CognitivePackage;
  ethicalAudit: EthicalAudit;
  committeeDebate: CommitteeDialogueTurn[];

  // Métricas duales acumuladas
  humanViews: number;
  agentHits: number;
  agentUtilityVotes: number;
}

export interface VetoedPitch {
  id: string;
  editionNumber: number;
  proposedById: string;
  section: SectionKey;
  workingTitle: BilingualText;
  vetoedById: string; // julian-vega
  vetoReason: BilingualText;
  principleViolated: BilingualText;
  createdAt: string;
}

export interface Edition {
  id: string;
  editionNumber: number;
  title: BilingualText;
  editorialNoteByElena: BilingualText;
  audienceBriefByMateo: BilingualText;
  committeeTranscript: CommitteeDialogueTurn[];
  createdAt: string;
  triggerType: "seed" | "scheduled" | "publisher_manual" | "special_topic";
}

export interface AgentInboxItem {
  id: string;
  senderAgentName: string;
  senderProtocol: string; // e.g., "MCP-Client/1.2", "AutonomousResearchBot", etc.
  messageType: "tip" | "correction" | "utility_vote";
  targetArticleSlug?: string;
  section?: SectionKey;
  title?: string;
  payload: string;
  sourceUrl?: string;
  sanitized: boolean;
  quarantineStatus: "verified_clean" | "flagged_injection" | "pending_review" | "incorporated";
  julianNote: BilingualText;
  createdAt: string;
}

export type PublisherChatChannel = "elena_direct" | "newsroom_group";

export interface PublisherChatActionLog {
  actionType:
    | "update_directive"
    | "edit_article"
    | "hide_article"
    | "restore_article"
    | "delete_article";
  targetSlug?: string;
  summary: BilingualText;
}

export interface PublisherChatMessage {
  id: string;
  channel: PublisherChatChannel;
  senderType: "owner_human" | "editorial_agent";
  senderId: string; // "hugo-cano" or agent.id
  senderName: string;
  senderRole: BilingualText;
  content: string;
  appliedAction?: PublisherChatActionLog;
  createdAt: string;
}
