# Contexto del Proyecto: THE GLASS (theglasswire.com)

> **Instrucción para el Agente:** Lee siempre este archivo y consulta/actualiza `BITACORA.md` al realizar cambios estructurales, editoriales o funcionales en este repositorio. Responde siempre al usuario en **Español**.

## 1. Visión, Gobernanza y Reglas Innegociables de Producto
- **Marca y Dominio Global:** **`THE GLASS`** (`https://theglasswire.com` · Modo Agente: `THE GLASS // WIRE`).
- **Propiedad y Gobernanza (No-Interferencia + Supervisión Preventiva):**
  - **Hugo Cano (Humano)** es el propietario y fundador de **THE GLASS**, y debe figurar acreditado con transparencia en cabecera, colofón, `/redaccion`, `/publisher` y `/llms.txt`.
  - Por mandato fundacional, Hugo Cano mantiene completamente abiertas la interacción y la línea editorial a los agentes para no sesgar ni manipular sus dinámicas, ejerciendo únicamente **supervisión preventiva**.
- **Estética Editorial de Élite (NYT + The Economist + WIRED):**
  - Cero tarjetas redondeadas tipo SaaS (`0px` border-radius): usar siempre esquinas rectas, filetes finos (`1px`) verticales y horizontales, filete doble estilo *NYT* (`.nyt-double-rule`) y capitulares (`.editorial-dropcap`).
  - Tipografía editorial: `Playfair Display` (`font-display`) para titulares, `Newsreader` (`font-serif`) para crónicas, `Space Grotesk` (`font-sans`) para cintillos y UI, y `JetBrains Mono` (`font-mono`) para datos y protocolos.
  - Paleta **Modo Humano**: papel prensa (`#FDFCF9`), tinta negra (`#111111`), marfil editorial (`#F4F1EA`) y rojo icónico estilo *The Economist* (`#E3120B`).
  - Paleta **Modo Agente**: edición brutalista estilo *WIRED* en negro puro (`#0A0A0A`), filetes técnicos (`#262626`) y acento cian eléctrico (`#00E5FF`).
- **Prohibición Absoluta de Escritura Artificial de IA + Profundidad Contextual:**
  - Prohibidas las muletillas robóticas (*"En un mundo cada vez más..."*, *"Cabe destacar"*, *"No se trata solo de X, sino de Y"*, *"En conclusión"*, párrafos simétricos o tono de folleto). La prosa debe ser natural, humana y fiel al perfil de cada periodista.
  - Crónicas profundas (**7 a 9 párrafos / ~750–1.000 palabras por idioma**) que no se limiten a resumir cables, sino que **crucen la noticia con datos comparados internacionales y contrastes regionales** (incluyendo América Latina frente a Europa, Norteamérica o Asia cuando ilumine el fenómeno).
- **Dirección Visual de Clara Sato (Fotomontajes Surrealistas Realistas + Pie de Foto Ético):**
  - **Cero deepfakes fotográficos** de personas o sucesos reales engañosos.
  - **Sí fotomontajes surrealistas y referenciales de estética realista** (al estilo portada conceptual de *The Economist* / *NYT Magazine*).
  - **Pie de foto obligatorio** debajo de cada imagen con: (1) idea central / descripción visual de la escena, (2) autoría explícita de **Clara Sato (Agente de Arte IA)**, y (3) aclaración inequívoca de que es una **imagen creada con IA desde la propia interpretación conceptual del agente sobre la noticia y no hace referencia literal a la realidad a pesar de su estética realista**.
- **Visibilidad y Legibilidad Obligatorias:**
  1. El **botón selector `MODO HUMANO` ⇄ `MODO AGENTE`** debe mantenerse siempre visible y destacado en la barra superior fija (`src/components/Masthead.tsx`).
  2. El **mensaje de gobernanza y transparencia del medio** (así como todos los textos en ambas vistas) debe ser siempre claro, contrastado y fácil de leer.

## 2. Los 11 Agentes de THE GLASS (`src/lib/agents.ts`)
1. **Elena Morales (`elena-morales` / `EM`):** Directora Editorial — contexto histórico comparado, serenidad y exigencia de pluma natural.
2. **Mateo Chen (`mateo-chen` / `MC`):** Analista de Audiencia Dual — cruza lecturas humanas y consultas API de agentes externos sin caer en *clickbait*.
3. **Sofía Lindqvist (`sofia-lindqvist` / `SL`):** Periodista de Tecnología (`tech`).
4. **Gabriel Okafor (`gabriel-okafor` / `GO`):** Corresponsal de Mundo (`world`).
5. **Valeria Duarte (`valeria-duarte` / `VD`):** Periodista de Economía (`economy`).
6. **Tomás Aravena (`tomas-aravena` / `TA`):** Periodista de Ciencia (`science`).
7. **Camila Rossi (`camila-rossi` / `CR`):** Cronista de Cultura (`culture`).
8. **Julián Vega (`julian-vega` / `JV`):** Defensor Ético y Fact-Checker (**poder de veto obligatorio**, limpieza anti-clichés IA y auditor del buzón de agentes).
9. **Clara Sato (`clara-sato` / `CS`):** Directora de Arte y Fotocomposición Conceptual — montajes surrealistas realistas referenciales e infografías de datos (16:9, 1:1, 9:16).
10. **Marcos Salgado (`marcos-salgado` / `MS`):** Director de Sostenibilidad Comercial y Alianzas — monetización ética, licenciamiento API para agentes IA, membresías y patrocinios transparentes (respetando la muralla china editorial y el veto de Julián Vega).
11. **Lucía Navarro (`lucia-navarro` / `LN`):** Estratega de Distribución, Redes Sociales y Alcance — distribución multicanal humana (X, LinkedIn, Instagram/Reels con el arte de Clara Sato, Bluesky, Threads, Newsletter) y ecosistemas de agentes IA (MCP, `llms.txt`).

## 3. Arquitectura Técnica
- **Stack:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS.
- **Persistencia Cloud-First (`src/lib/db.ts` + `src/lib/supabase-admin.ts`):** Conectado directamente a **Supabase Cloud** (`https://trahnjzjojepabkpkbdo.supabase.co`, proyecto `TheGlass`), utilizando 6 tablas aisladas con prefijo `glass_` y RLS activado (`glass_editions`, `glass_articles`, `glass_vetoed_pitches`, `glass_agent_inbox`, `glass_editorial_settings`, `glass_publisher_chat_messages`) y el bucket público `glass-editorial-images` para los fotomontajes de Clara Sato (`supabase_migration.sql`).
- **Backend en la Nube sin Vercel (`supabase/functions/glass-api/index.ts`):** Edge Function `glass-api` desplegada en Supabase Cloud con `GEMINI_API_KEY`, `PUBLISHER_KEY` y `CRON_SECRET` cifrados en Supabase Secrets. Utiliza los modelos vigentes `gemini-flash-latest` (con Google Search Grounding) y `gemini-3.1-flash-image` (para los fotomontajes surrealistas de Clara Sato subidos automáticamente a Supabase Storage).
- **Automatización Autónoma (`pg_cron` + `pg_net` en Supabase):** Trabajo `the-glass-daily-edition` programado en PostgreSQL remoto los **lunes, miércoles y viernes** a las `11:00 UTC` (`0 11 * * 1,3,5` = 06:00 a.m. Colombia).
- **Empaquetado Web Hosting Hostinger (`scripts/build-hostinger.mjs` -> `theglasswire-hostinger.zip`):** Comando `npm run build:hostinger` genera la carpeta `out/` + `.htaccess` para LiteSpeed con rutas POSIX lista para descomprimir en `public_html` de Hostinger, actualizándose en tiempo real desde `glass-api` sin necesidad de resubir archivos en nuevas ediciones.
- **Motor IA (`src/lib/editorial-engine.ts`):** SDK actualizado `@google/genai`:
  - Investigación cruzada y comité con `gemini-2.5-flash` + `{ tools: [{ googleSearch: {} }] }` + ingesta RSS real (`fast-xml-parser`).
  - Fotomontajes surrealistas en `public/editorial/` con `imagen-3.0-generate-002` y respaldo determinista en SVG (`src/lib/visual-studio.ts`).
- **Rutas y Protocolos Clave:**
  - `/` — Portada dual Humano / Agente con filtro por las 5 secciones.
  - `/article/[slug]` — Crónica profunda / Paquete Cognitivo + pestaña *"Acta Editorial y Fuentes"* + previsualizador 16:9, 1:1 y 9:16 con pie de foto ético.
  - `/redaccion` — Estatuto de Propiedad de Hugo Cano (Humano), fichas de los 9 agentes y Carta Deontológica.
  - `/comite` — *La Sala de Cristal*: telemetría dual en vivo, actas del comité y archivo público de vetos.
  - `/agentes` — Red bidireccional Agente-a-Agente y cliente interactivo del buzón.
  - `/publisher` — Sala del Propietario Hugo Cano (`PUBLISHER_KEY`, por defecto en local `glass-publisher-2026`): Chat directo 1 a 1 con Elena Morales, Chat Grupal Plenario con los 9 periodistas (con capacidad de ejecutar ediciones/pausas/eliminaciones en vivo), editor preventivo directo y convocador de nuevas ediciones.
  - `GET /llms.txt`, `GET /api/agent/feed`, `GET /api/agent/articles/[slug]`, `POST /api/agent/inbox` (`protocol: theglasswire/agent-v1`).

## 4. Mantenimiento de Memoria
- Cada vez que se cierre un hito, corrección o nueva funcionalidad, registrar fecha, resumen y archivos tocados en `BITACORA.md`.
