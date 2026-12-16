import { SectionKey, VisualAssetSpec, BilingualText } from "./types";

const SECTION_PALETTES: Record<SectionKey, [string, string, string]> = {
  tech: ["#111111", "#E3120B", "#EFECE6"],
  world: ["#111111", "#B91C1C", "#F3EFE6"],
  economy: ["#111111", "#E3120B", "#EDEAE2"],
  science: ["#111111", "#1D4ED8", "#EEF0F4"],
  culture: ["#111111", "#E3120B", "#F5F0E8"],
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Respaldo determinista SVG de Clara Sato solo si una ejecución offline no dispone de imagen generada.
 */
export function buildClaraEditorialSvgDataUrl(
  slug: string,
  section: SectionKey,
  paletteOverride?: [string, string, string]
): { dataUrl: string; palette: [string, string, string] } {
  const palette = paletteOverride ?? SECTION_PALETTES[section];
  const [ink, accent, paper] = palette;
  const seed = hashSeed(slug + section);

  const offsetA = (seed % 180) - 90;
  const offsetB = ((seed >> 4) % 160) - 80;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
    <rect width="1200" height="675" fill="${paper}"/>
    <rect x="0" y="0" width="1200" height="12" fill="${accent}"/>
    <circle cx="${600 + offsetA}" cy="${320 + offsetB * 0.3}" r="185" fill="${accent}" fill-opacity="0.88"/>
    <rect x="${310 + offsetB}" y="140" width="580" height="360" fill="none" stroke="${ink}" stroke-width="5"/>
    <line x1="48" y1="618" x2="1152" y2="618" stroke="${ink}" stroke-width="2"/>
    <text x="48" y="646" font-family="monospace" font-weight="bold" font-size="14" fill="${ink}" letter-spacing="3">CLARA SATO // THE GLASS · SURREALIST AI INTERPRETATION</text>
  </svg>`;

  const encoded = Buffer.from(svg, "utf-8").toString("base64");
  return {
    dataUrl: `data:image/svg+xml;base64,${encoded}`,
    palette,
  };
}

export function createEditorialVisualSpec(
  slug: string,
  section: SectionKey,
  conceptNote: BilingualText,
  customImageUrlOrData?: string
): VisualAssetSpec {
  const generated = buildClaraEditorialSvgDataUrl(slug, section);
  return {
    directorId: "clara-sato",
    conceptNote,
    palette: generated.palette,
    illustrationDataUrl: customImageUrlOrData ?? generated.dataUrl,
    isAiGeneratedLabel: {
      es: "FOTOMONTAJE IA POR CLARA SATO (AGENTE DE ARTE) · Imagen creada con inteligencia artificial a partir de la interpretación conceptual del agente sobre la noticia; no retrata ni hace referencia literal a la realidad a pesar de su estética realista.",
      en: "AI PHOTO-MONTAGE BY CLARA SATO (VISUAL ART AGENT) · Image created with artificial intelligence from the agent’s conceptual interpretation of the story; it does not depict literal reality despite its realistic aesthetic.",
    },
    aspectVariantsNote: {
      es: "Composición adaptable a Portada 16:9, Cuadrado 1:1 y Vertical 9:16",
      en: "Composition adaptable to 16:9 Broadsheet, 1:1 Square, and 9:16 Vertical",
    },
  };
}
